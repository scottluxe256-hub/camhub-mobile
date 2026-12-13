package com.camhub.app.logics.auth

import android.net.Uri
import com.camhub.app.data.model.ProfileItem

sealed interface AuthGateState {
    data object Checking : AuthGateState
    data object Unauthenticated : AuthGateState
    data class NeedsOnboarding(val userId: String) : AuthGateState
    data class AuthenticatedReady(val profile: ProfileItem) : AuthGateState
}

data class AuthUiState(
    val gateState: AuthGateState = AuthGateState.Checking,
    val currentView: AuthView = AuthView.LOGIN,

    // Login & Register
    val email: String = "",
    val password: String = "",
    val showPassword: Boolean = false,
    val isLoading: Boolean = false,
    val isGoogleLoading: Boolean = false,
    val errorMsg: String = "",
    val emailCallbackError: String = "",
    val shakeEmailTrigger: Int = 0,

    // OTP & Reset Password
    val recoveryEmail: String = "",
    val otpDigits: List<String> = List(6) { "" },
    val isSendingInitialOtp: Boolean = false,
    val isVerifyingOtp: Boolean = false,
    val isResendingOtp: Boolean = false,
    val otpCooldown: Int = 60,
    val newPassword: String = "",
    val confirmPassword: String = "",
    val showResetPassword: Boolean = false,
    val isSavingPassword: Boolean = false,

    // Onboarding 2 Langkah
    val onboardingStep: Int = 1,
    val namaLengkap: String = "",
    val nis: String = "",
    val kelas: String = "",
    val photoUri: Uri? = null,
    val isSavingOnboarding: Boolean = false,

    // Pesan Toast / Banner Singkat
    val toastMessage: String? = null
) {
    val isBusy: Boolean
        get() = isLoading || isGoogleLoading || isSendingInitialOtp || isVerifyingOtp || isSavingPassword
}
