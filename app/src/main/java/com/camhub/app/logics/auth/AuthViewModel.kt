package com.camhub.app.logics.auth

import android.content.Context
import android.net.Uri
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.NoCredentialException
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.camhub.app.BuildConfig
import com.camhub.app.data.model.CheckAuthProviderParams
import com.camhub.app.data.model.ProfileItem
import com.camhub.app.data.remote.CloudinaryUploader
import com.camhub.app.data.remote.SupabaseProvider
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.auth.OtpType
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.auth.providers.Google
import io.github.jan.supabase.auth.providers.builtin.Email
import io.github.jan.supabase.auth.providers.builtin.IDToken
import io.github.jan.supabase.auth.status.SessionStatus
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.postgrest.rpc
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

class AuthViewModel : ViewModel() {

    private val supabase = SupabaseProvider.client
    private var recoveryClient: SupabaseClient? = null
    private var cooldownJob: Job? = null

    private val _uiState = MutableStateFlow(AuthUiState())
    val uiState: StateFlow<AuthUiState> = _uiState.asStateFlow()

    init {
        observeAuthSession()
    }

    private fun observeAuthSession() {
        viewModelScope.launch {
            supabase.auth.sessionStatus.collect { status ->
                when (status) {
                    is SessionStatus.Authenticated -> {
                        val userId = status.session.user?.id
                        if (userId != null) {
                            evaluateProfileGate(userId)
                        } else {
                            _uiState.update { it.copy(gateState = AuthGateState.Unauthenticated) }
                        }
                    }
                    is SessionStatus.NotAuthenticated -> {
                        _uiState.update { it.copy(gateState = AuthGateState.Unauthenticated) }
                    }
                    else -> {
                        // Tetap di Checking saat Initializing / Refreshing
                    }
                }
            }
        }
    }

    private suspend fun evaluateProfileGate(userId: String) {
        try {
            val profile = supabase.postgrest["profiles"]
                .select {
                    filter { eq("id", userId) }
                }
                .decodeSingleOrNull<ProfileItem>()

            val isComplete = profile != null &&
                !profile.namaLengkap.isNullOrBlank() &&
                !profile.nis.isNullOrBlank() &&
                !profile.kelas.isNullOrBlank()

            if (isComplete && profile != null) {
                _uiState.update {
                    it.copy(gateState = AuthGateState.AuthenticatedReady(profile))
                }
            } else {
                _uiState.update {
                    it.copy(
                        gateState = AuthGateState.NeedsOnboarding(userId),
                        onboardingStep = 1,
                        namaLengkap = profile?.namaLengkap.orEmpty(),
                        nis = profile?.nis.orEmpty(),
                        kelas = profile?.kelas.orEmpty()
                    )
                }
            }
        } catch (_: Exception) {
            _uiState.update {
                it.copy(gateState = AuthGateState.NeedsOnboarding(userId))
            }
        }
    }

    // ================= NAVIGASI & INPUT UMUM =================

    fun switchView(target: AuthView) {
        if (target != AuthView.OTP && target != AuthView.RESET) {
            cooldownJob?.cancel()
            recoveryClient = null
        }
        _uiState.update {
            it.copy(
                currentView = target,
                errorMsg = "",
                emailCallbackError = "",
                password = if (target == AuthView.LOGIN || target == AuthView.REGISTER) "" else it.password
            )
        }
    }

    fun onEmailChange(value: String) {
        _uiState.update {
            it.copy(
                email = value,
                errorMsg = "",
                emailCallbackError = ""
            )
        }
    }

    fun onPasswordChange(value: String) {
        _uiState.update {
            it.copy(
                password = value,
                errorMsg = ""
            )
        }
    }

    fun toggleShowPassword() {
        _uiState.update { it.copy(showPassword = !it.showPassword) }
    }

    fun clearToast() {
        _uiState.update { it.copy(toastMessage = null) }
    }

    private suspend fun checkAuthProvider(email: String): String {
        return try {
            supabase.postgrest.rpc(
                function = "check_auth_provider",
                parameters = CheckAuthProviderParams(pEmail = email)
            ).decodeAs<String>()
        } catch (_: Exception) {
            "none"
        }
    }

    // ================= LOGIN & REGISTER EMAIL =================

    fun handleLogin() {
        val state = _uiState.value
        if (state.isBusy) return

        val trimmedEmail = state.email.trim().lowercase()
        if (!isValidEmail(trimmedEmail)) {
            _uiState.update { it.copy(errorMsg = "Format alamat email belum valid.") }
            return
        }
        if (state.password.isEmpty()) {
            _uiState.update { it.copy(errorMsg = "Kata sandi wajib diisi.") }
            return
        }

        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMsg = "", emailCallbackError = "") }
            try {
                val providerStatus = checkAuthProvider(trimmedEmail)
                if (providerStatus == "google" || providerStatus == "none") {
                    _uiState.update {
                        it.copy(isLoading = false, errorMsg = "Akun tidak ditemukan.")
                    }
                    return@launch
                }

                supabase.auth.signInWith(Email) {
                    email = trimmedEmail
                    password = state.password
                }

                _uiState.update {
                    it.copy(
                        isLoading = false,
                        toastMessage = "Berhasil masuk ke CamHub!"
                    )
                }
            } catch (err: Throwable) {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        errorMsg = getAuthErrorMessage(err, "Kata sandi yang kamu masukkan salah.")
                    )
                }
            }
        }
    }

    fun handleRegister() {
        val state = _uiState.value
        if (state.isBusy) return

        val cleanEmail = state.email.trim().lowercase()
        if (!isValidEmail(cleanEmail)) {
            _uiState.update { it.copy(errorMsg = "Format alamat email belum valid.") }
            return
        }
        if (state.password.length < 6) {
            _uiState.update { it.copy(errorMsg = "Kata sandi minimal 6 karakter.") }
            return
        }

        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMsg = "") }
            try {
                val providerStatus = checkAuthProvider(cleanEmail)
                if (providerStatus == "google") {
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            errorMsg = "Email ini sudah terdaftar melalui Google. Silakan masuk lewat tombol Google."
                        )
                    }
                    return@launch
                }
                if (providerStatus == "email") {
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            errorMsg = "Email ini sudah terdaftar. Silakan langsung masuk."
                        )
                    }
                    return@launch
                }

                supabase.auth.signUpWith(Email) {
                    email = cleanEmail
                    password = state.password
                }

                _uiState.update {
                    it.copy(
                        isLoading = false,
                        toastMessage = "Pendaftaran berhasil! Akun CamHub kamu sudah aktif."
                    )
                }
            } catch (err: Throwable) {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        errorMsg = getAuthErrorMessage(err, "Terjadi kesalahan saat mendaftar.")
                    )
                }
            }
        }
    }

    // ================= LOGIN GOOGLE NATIVE (CREDENTIAL MANAGER) =================

    fun handleGoogleSignIn(context: Context, isRegisterMode: Boolean = false) {
        val state = _uiState.value
        if (state.isBusy) return

        val webClientId = BuildConfig.GOOGLE_WEB_CLIENT_ID
        if (webClientId.isBlank()) {
            _uiState.update {
                it.copy(errorMsg = "GOOGLE_WEB_CLIENT_ID belum dikonfigurasi.")
            }
            return
        }

        viewModelScope.launch {
            _uiState.update { it.copy(isGoogleLoading = true, errorMsg = "") }
            try {
                val signInWithGoogleOption = GetSignInWithGoogleOption.Builder(
                    serverClientId = webClientId
                ).build()

                val request = GetCredentialRequest.Builder()
                    .addCredentialOption(signInWithGoogleOption)
                    .build()

                val credentialManager = CredentialManager.create(context)
                val result = credentialManager.getCredential(
                    request = request,
                    context = context
                )

                val credential = result.credential
                if (credential !is CustomCredential ||
                    credential.type != GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
                ) {
                    throw IllegalStateException("Token kredensial Google tidak ditemukan.")
                }

                val googleCredential = GoogleIdTokenCredential.createFrom(credential.data)
                val googleToken = googleCredential.idToken

                // 1. Cek provider sebelum menukar token ke Supabase
                val googleEmail = extractEmailFromGoogleJwt(googleToken)
                if (googleEmail != null) {
                    val providerStatus = checkAuthProvider(googleEmail)
                    if (providerStatus == "email") {
                        _uiState.update {
                            it.copy(
                                isGoogleLoading = false,
                                errorMsg = if (isRegisterMode) {
                                    "Email ini sudah terdaftar menggunakan kata sandi manual. Silakan masuk lewat form Email."
                                } else {
                                    "Akun tidak ditemukan pada jalur Google. Akun ini terdaftar menggunakan email & kata sandi manual."
                                }
                            )
                        }
                        return@launch
                    }
                }

                // 2. Tukar ID Token ke Supabase
                supabase.auth.signInWith(IDToken) {
                    idToken = googleToken
                    provider = Google
                }

                // 3. Pengaman cadangan cek identities setelah sesi terbentuk
                val currentUser = supabase.auth.currentUserOrNull()
                val hasEmailIdentity = currentUser?.identities?.any { it.provider == "email" } == true
                if (hasEmailIdentity) {
                    supabase.auth.signOut()
                    _uiState.update {
                        it.copy(
                            isGoogleLoading = false,
                            errorMsg = "Akun tidak ditemukan pada jalur Google. Silakan masuk menggunakan email & kata sandi manual."
                        )
                    }
                    return@launch
                }

                _uiState.update {
                    it.copy(
                        isGoogleLoading = false,
                        toastMessage = "Berhasil masuk ke CamHub!"
                    )
                }
            } catch (_: GetCredentialCancellationException) {
                _uiState.update { it.copy(isGoogleLoading = false) }
            } catch (_: NoCredentialException) {
                _uiState.update {
                    it.copy(
                        isGoogleLoading = false,
                        errorMsg = "Akun Google tidak tersedia atau belum terdaftar di konfigurasi OAuth aplikasi."
                    )
                }
            } catch (err: Throwable) {
                _uiState.update {
                    it.copy(
                        isGoogleLoading = false,
                        errorMsg = getAuthErrorMessage(err, "Gagal menghubungkan akun Google.")
                    )
                }
            }
        }
    }

    // ================= LUPA SANDI, OTP & RESET SANDI =================

    fun handleForgotPassword() {
        val state = _uiState.value
        if (state.isBusy) return

        val trimmedEmail = state.email.trim().lowercase()
        if (!isValidEmail(trimmedEmail)) {
            _uiState.update {
                it.copy(
                    emailCallbackError = if (trimmedEmail.isEmpty()) {
                        "Isi alamat email di atas terlebih dahulu sebelum reset sandi!"
                    } else {
                        "Format email di atas belum valid!"
                    },
                    shakeEmailTrigger = it.shakeEmailTrigger + 1
                )
            }
            return
        }

        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, emailCallbackError = "") }
            val providerStatus = checkAuthProvider(trimmedEmail)
            if (providerStatus == "google" || providerStatus == "none") {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        emailCallbackError = "Akun tidak ditemukan.",
                        shakeEmailTrigger = it.shakeEmailTrigger + 1
                    )
                }
                return@launch
            }

            _uiState.update {
                it.copy(
                    isLoading = false,
                    recoveryEmail = trimmedEmail,
                    otpDigits = List(6) { "" },
                    currentView = AuthView.OTP
                )
            }
            sendInitialOtp(trimmedEmail)
        }
    }

    private fun sendInitialOtp(email: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isSendingInitialOtp = true, errorMsg = "") }
            try {
                supabase.auth.resetPasswordForEmail(email)
                _uiState.update {
                    it.copy(
                        isSendingInitialOtp = false,
                        toastMessage = "Kode OTP 6 digit terkirim ke email!"
                    )
                }
                startOtpCooldown(60)
            } catch (err: Throwable) {
                _uiState.update {
                    it.copy(
                        isSendingInitialOtp = false,
                        otpCooldown = 0,
                        errorMsg = getAuthErrorMessage(err, "Gagal mengirim kode OTP ke email.")
                    )
                }
            }
        }
    }

    private fun startOtpCooldown(seconds: Int) {
        cooldownJob?.cancel()
        _uiState.update { it.copy(otpCooldown = seconds) }
        cooldownJob = viewModelScope.launch {
            var remaining = seconds
            while (remaining > 0) {
                delay(1000L)
                remaining -= 1
                _uiState.update { it.copy(otpCooldown = remaining) }
            }
        }
    }

    fun onOtpDigitChange(index: Int, value: String) {
        val cleanDigits = value.filter { it.isDigit() }
        if (cleanDigits.length > 1) {
            // Mendukung tempel (paste) kode 6 digit sekaligus
            val pasted = cleanDigits.take(6)
            val updated = List(6) { idx -> pasted.getOrNull(idx)?.toString().orEmpty() }
            _uiState.update { it.copy(otpDigits = updated, errorMsg = "") }
            return
        }

        val next = _uiState.value.otpDigits.toMutableList()
        next[index] = cleanDigits
        _uiState.update { it.copy(otpDigits = next, errorMsg = "") }
    }

    fun handleResendOtp() {
        val state = _uiState.value
        if (state.otpCooldown > 0 || state.isResendingOtp || state.isSendingInitialOtp) return
        val email = state.recoveryEmail
        if (email.isBlank()) return

        viewModelScope.launch {
            _uiState.update { it.copy(isResendingOtp = true, errorMsg = "") }
            try {
                supabase.auth.resetPasswordForEmail(email)
                _uiState.update {
                    it.copy(
                        isResendingOtp = false,
                        otpDigits = List(6) { "" },
                        toastMessage = "Kode OTP baru telah dikirim!"
                    )
                }
                startOtpCooldown(60)
            } catch (err: Throwable) {
                _uiState.update {
                    it.copy(
                        isResendingOtp = false,
                        errorMsg = getAuthErrorMessage(err, "Gagal mengirim ulang kode OTP.")
                    )
                }
            }
        }
    }

    fun handleVerifyOtp() {
        val state = _uiState.value
        val otpCode = state.otpDigits.joinToString("")
        if (state.recoveryEmail.isBlank()) {
            switchView(AuthView.LOGIN)
            return
        }
        if (otpCode.length != 6) {
            _uiState.update { it.copy(errorMsg = "Masukkan 6 digit kode OTP terlebih dahulu.") }
            return
        }

        viewModelScope.launch {
            _uiState.update { it.copy(isVerifyingOtp = true, errorMsg = "") }
            try {
                val ephemeral = SupabaseProvider.createEphemeralClient()
                ephemeral.auth.verifyEmailOtp(
                    type = OtpType.Email.RECOVERY,
                    email = state.recoveryEmail,
                    token = otpCode
                )

                recoveryClient = ephemeral
                cooldownJob?.cancel()
                _uiState.update {
                    it.copy(
                        isVerifyingOtp = false,
                        newPassword = "",
                        confirmPassword = "",
                        currentView = AuthView.RESET,
                        toastMessage = "OTP valid! Silakan buat sandi baru."
                    )
                }
            } catch (err: Throwable) {
                val msg = getAuthErrorMessage(err, "Kode OTP salah atau sudah kedaluwarsa.")
                _uiState.update {
                    it.copy(
                        isVerifyingOtp = false,
                        errorMsg = if (msg.contains("expired", true) || msg.contains("invalid", true) || msg.contains("token", true)) {
                            "Kode OTP salah atau sudah kedaluwarsa. Periksa kembali atau kirim ulang kode."
                        } else {
                            msg
                        }
                    )
                }
            }
        }
    }

    fun onNewPasswordChange(value: String) {
        _uiState.update { it.copy(newPassword = value, errorMsg = "") }
    }

    fun onConfirmPasswordChange(value: String) {
        _uiState.update { it.copy(confirmPassword = value, errorMsg = "") }
    }

    fun toggleShowResetPassword() {
        _uiState.update { it.copy(showResetPassword = !it.showResetPassword) }
    }

    fun handleSaveNewPassword() {
        val state = _uiState.value
        val client = recoveryClient
        if (client == null || state.recoveryEmail.isBlank()) {
            _uiState.update { it.copy(errorMsg = "Sesi verifikasi tidak ditemukan, silakan ulangi.") }
            switchView(AuthView.LOGIN)
            return
        }
        if (state.newPassword.length < 6) {
            _uiState.update { it.copy(errorMsg = "Kata sandi baru minimal 6 karakter.") }
            return
        }
        if (state.newPassword != state.confirmPassword) {
            _uiState.update { it.copy(errorMsg = "Konfirmasi kata sandi tidak cocok.") }
            return
        }

        viewModelScope.launch {
            _uiState.update { it.copy(isSavingPassword = true, errorMsg = "") }
            try {
                client.auth.updateUser {
                    password = state.newPassword
                }

                supabase.auth.signInWith(Email) {
                    email = state.recoveryEmail
                    password = state.newPassword
                }

                recoveryClient = null
                _uiState.update {
                    it.copy(
                        isSavingPassword = false,
                        recoveryEmail = "",
                        newPassword = "",
                        confirmPassword = "",
                        currentView = AuthView.LOGIN,
                        toastMessage = "Kata sandi berhasil diperbarui & otomatis masuk!"
                    )
                }
            } catch (err: Throwable) {
                _uiState.update {
                    it.copy(
                        isSavingPassword = false,
                        errorMsg = getAuthErrorMessage(err, "Sesi pemulihan berakhir. Silakan ulangi dari Lupa Sandi.")
                    )
                }
            }
        }
    }

    // ================= ONBOARDING 2 LANGKAH =================

    fun onNamaChange(value: String) {
        _uiState.update { it.copy(namaLengkap = value, errorMsg = "") }
    }

    fun onNisChange(value: String) {
        _uiState.update { it.copy(nis = value, errorMsg = "") }
    }

    fun onKelasChange(value: String) {
        _uiState.update { it.copy(kelas = value, errorMsg = "") }
    }

    fun handleOnboardingNext() {
        val state = _uiState.value
        if (state.namaLengkap.isBlank() || state.nis.isBlank() || state.kelas.isBlank()) {
            _uiState.update {
                it.copy(errorMsg = "Harap isi Nama, NIS, dan Kelas dulu ya, Bro!")
            }
            return
        }
        _uiState.update { it.copy(onboardingStep = 2, errorMsg = "") }
    }

    fun handleOnboardingBack() {
        _uiState.update { it.copy(onboardingStep = 1, errorMsg = "") }
    }

    fun onPhotoSelected(uri: Uri?) {
        _uiState.update { it.copy(photoUri = uri, errorMsg = "") }
    }

    fun handleFinalizeOnboarding(context: Context, skipPhoto: Boolean) {
        val state = _uiState.value
        val gate = state.gateState as? AuthGateState.NeedsOnboarding ?: return
        if (state.isSavingOnboarding) return

        viewModelScope.launch {
            _uiState.update { it.copy(isSavingOnboarding = true, errorMsg = "") }
            try {
                var finalPhotoUrl: String? = null
                var publicId: String? = null

                val selectedUri = state.photoUri
                if (!skipPhoto && selectedUri != null) {
                    val uploadResult = CloudinaryUploader.uploadImage(
                        context = context,
                        imageUri = selectedUri,
                        mode = "avatar"
                    )
                    finalPhotoUrl = uploadResult.imageUrl
                    publicId = uploadResult.publicId
                }

                val newProfile = ProfileItem(
                    id = gate.userId,
                    namaLengkap = state.namaLengkap.trim(),
                    nis = state.nis.trim(),
                    kelas = state.kelas.trim(),
                    role = "siswa",
                    fotoUrl = finalPhotoUrl,
                    fotoPublicId = publicId
                )

                supabase.postgrest["profiles"].upsert(newProfile)

                _uiState.update {
                    it.copy(
                        isSavingOnboarding = false,
                        gateState = AuthGateState.AuthenticatedReady(newProfile),
                        toastMessage = "Profil berhasil dibuat! Selamat datang di CamHub."
                    )
                }
            } catch (err: Throwable) {
                _uiState.update {
                    it.copy(
                        isSavingOnboarding = false,
                        errorMsg = getAuthErrorMessage(err, "Terjadi kesalahan saat menyimpan data profil.")
                    )
                }
            }
        }
    }
}
