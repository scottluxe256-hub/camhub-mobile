package com.camhub.app.ui.auth

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.keyframes
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.camhub.app.logics.auth.AuthUiState
import com.camhub.app.logics.auth.AuthView
import com.camhub.app.logics.auth.AuthViewModel
import com.camhub.app.logics.auth.isValidEmail
import kotlin.math.roundToInt

@Composable
fun LoginFormContent(
    uiState: AuthUiState,
    viewModel: AuthViewModel
) {
    val context = LocalContext.current
    val focusManager = LocalFocusManager.current
    val shakeOffset = remember { Animatable(0f) }

    LaunchedEffect(uiState.shakeEmailTrigger) {
        if (uiState.shakeEmailTrigger > 0) {
            shakeOffset.animateTo(
                targetValue = 0f,
                animationSpec = keyframes {
                    durationMillis = 350
                    -12f at 60
                    12f at 130
                    -8f at 200
                    8f at 270
                    0f at 350
                }
            )
        }
    }

    val isEmailReady = isValidEmail(uiState.email)

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        CamHubLogoBadge()
        Spacer(modifier = Modifier.height(14.dp))
        Text(
            text = "Masuk Akun",
            color = AuthTextPrimary,
            fontSize = 24.sp,
            fontWeight = FontWeight.ExtraBold
        )
        Text(
            text = "Gunakan email yang terdaftar.",
            color = AuthTextMuted,
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium,
            modifier = Modifier.padding(top = 4.dp, bottom = 20.dp)
        )

        if (uiState.errorMsg.isNotBlank()) {
            CamHubErrorBanner(message = uiState.errorMsg)
            Spacer(modifier = Modifier.height(14.dp))
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .offset { IntOffset(shakeOffset.value.roundToInt(), 0) }
        ) {
            CamHubLabeledInput(
                label = "Email",
                value = uiState.email,
                onValueChange = viewModel::onEmailChange,
                placeholder = "nama@gmail.com",
                leadingIcon = Icons.Default.Email,
                enabled = !uiState.isBusy,
                isError = uiState.emailCallbackError.isNotBlank(),
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.Email,
                    imeAction = ImeAction.Next
                )
            )
            if (uiState.emailCallbackError.isNotBlank()) {
                Text(
                    text = uiState.emailCallbackError,
                    color = Color(0xFFF87171),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.padding(top = 6.dp, start = 4.dp)
                )
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        CamHubLabeledInput(
            label = "Kata Sandi",
            value = uiState.password,
            onValueChange = viewModel::onPasswordChange,
            placeholder = "Masukkan kata sandi",
            leadingIcon = Icons.Default.Lock,
            enabled = !uiState.isBusy,
            visualTransformation = if (uiState.showPassword) VisualTransformation.None else PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(
                keyboardType = KeyboardType.Password,
                imeAction = ImeAction.Done
            ),
            keyboardActions = KeyboardActions(
                onDone = {
                    focusManager.clearFocus()
                    viewModel.handleLogin()
                }
            ),
            trailingContent = {
                IconButton(onClick = viewModel::toggleShowPassword) {
                    Icon(
                        imageVector = if (uiState.showPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                        contentDescription = "Tampilkan sandi",
                        tint = AuthTextMuted,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 8.dp, bottom = 16.dp),
            horizontalArrangement = Arrangement.End
        ) {
            Text(
                text = "Lupa sandi?",
                color = if (isEmailReady) Color(0xFFFB923C) else Color(0xFF78716C),
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.clickable(enabled = !uiState.isBusy) {
                    focusManager.clearFocus()
                    viewModel.handleForgotPassword()
                }
            )
        }

        CamHubPrimaryButton(
            text = "Masuk Sekarang",
            onClick = {
                focusManager.clearFocus()
                viewModel.handleLogin()
            },
            enabled = !uiState.isBusy,
            isLoading = uiState.isLoading,
            trailingIcon = Icons.AutoMirrored.Filled.ArrowForward
        )

        CamHubOrDivider()

        CamHubGoogleButton(
            text = "Masuk dengan Google",
            isLoading = uiState.isGoogleLoading,
            enabled = !uiState.isBusy,
            onClick = {
                focusManager.clearFocus()
                viewModel.handleGoogleSignIn(context = context, isRegisterMode = false)
            }
        )

        Spacer(modifier = Modifier.height(22.dp))

        AuthFooterLink(
            promptText = "Belum punya akun?",
            actionText = "Daftar di sini",
            onClick = { viewModel.switchView(AuthView.REGISTER) }
        )
    }
}

@Composable
fun RegisterFormContent(
    uiState: AuthUiState,
    viewModel: AuthViewModel
) {
    val context = LocalContext.current
    val focusManager = LocalFocusManager.current

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        CamHubLogoBadge()
        Spacer(modifier = Modifier.height(14.dp))
        Text(
            text = "Pendaftaran",
            color = AuthTextPrimary,
            fontSize = 24.sp,
            fontWeight = FontWeight.ExtraBold
        )
        Text(
            text = "Gunakan email untuk membuat akun baru.",
            color = AuthTextMuted,
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium,
            modifier = Modifier.padding(top = 4.dp, bottom = 20.dp)
        )

        if (uiState.errorMsg.isNotBlank()) {
            CamHubErrorBanner(message = uiState.errorMsg)
            Spacer(modifier = Modifier.height(14.dp))
        }

        CamHubLabeledInput(
            label = "Email",
            value = uiState.email,
            onValueChange = viewModel::onEmailChange,
            placeholder = "nama@gmail.com",
            leadingIcon = Icons.Default.Email,
            enabled = !uiState.isBusy,
            keyboardOptions = KeyboardOptions(
                keyboardType = KeyboardType.Email,
                imeAction = ImeAction.Next
            )
        )

        Spacer(modifier = Modifier.height(14.dp))

        CamHubLabeledInput(
            label = "Buat Kata Sandi",
            value = uiState.password,
            onValueChange = viewModel::onPasswordChange,
            placeholder = "Minimal 6 karakter",
            leadingIcon = Icons.Default.Lock,
            enabled = !uiState.isBusy,
            visualTransformation = if (uiState.showPassword) VisualTransformation.None else PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(
                keyboardType = KeyboardType.Password,
                imeAction = ImeAction.Done
            ),
            keyboardActions = KeyboardActions(
                onDone = {
                    focusManager.clearFocus()
                    viewModel.handleRegister()
                }
            ),
            trailingContent = {
                IconButton(onClick = viewModel::toggleShowPassword) {
                    Icon(
                        imageVector = if (uiState.showPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                        contentDescription = "Tampilkan sandi",
                        tint = AuthTextMuted,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        )

        Spacer(modifier = Modifier.height(18.dp))

        CamHubPrimaryButton(
            text = "Buat Akun Sekarang",
            onClick = {
                focusManager.clearFocus()
                viewModel.handleRegister()
            },
            enabled = !uiState.isBusy,
            isLoading = uiState.isLoading
        )

        CamHubOrDivider()

        CamHubGoogleButton(
            text = "Daftar dengan Google",
            isLoading = uiState.isGoogleLoading,
            enabled = !uiState.isBusy,
            onClick = {
                focusManager.clearFocus()
                viewModel.handleGoogleSignIn(context = context, isRegisterMode = true)
            }
        )

        Spacer(modifier = Modifier.height(22.dp))

        AuthFooterLink(
            promptText = "Sudah punya akun?",
            actionText = "Masuk di sini",
            onClick = { viewModel.switchView(AuthView.LOGIN) }
        )
    }
}

@Composable
fun OtpFormContent(
    uiState: AuthUiState,
    viewModel: AuthViewModel
) {
    val focusManager = LocalFocusManager.current
    val focusRequesters = remember { List(6) { FocusRequester() } }

    LaunchedEffect(uiState.isSendingInitialOtp) {
        if (!uiState.isSendingInitialOtp) {
            runCatching { focusRequesters[0].requestFocus() }
        }
    }

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 12.dp),
            horizontalArrangement = Arrangement.Start
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .clip(CircleShape)
                    .clickable(enabled = !uiState.isVerifyingOtp && !uiState.isSendingInitialOtp) {
                        viewModel.switchView(AuthView.LOGIN)
                    }
                    .padding(vertical = 4.dp, horizontal = 6.dp)
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                    contentDescription = null,
                    tint = AuthTextMuted,
                    modifier = Modifier.size(15.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = "UBAH EMAIL",
                    color = AuthTextMuted,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }

        CamHubLogoBadge()
        Spacer(modifier = Modifier.height(14.dp))
        Text(
            text = "Masukkan OTP",
            color = AuthTextPrimary,
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold
        )

        if (uiState.isSendingInitialOtp) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 24.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .background(AuthOrange.copy(alpha = 0.10f))
                    .border(1.dp, AuthOrange.copy(alpha = 0.25f), RoundedCornerShape(16.dp))
                    .padding(horizontal = 20.dp, vertical = 28.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(44.dp)
                        .clip(CircleShape)
                        .background(AuthOrange.copy(alpha = 0.20f)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.Send,
                        contentDescription = null,
                        tint = Color(0xFFFB923C),
                        modifier = Modifier.size(20.dp)
                    )
                }
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = "Mengirim Kode OTP 6 Digit...",
                    color = AuthTextPrimary,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "Sedang mengirim ke ${uiState.recoveryEmail}",
                    color = AuthTextMuted,
                    fontSize = 11.sp,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(top = 4.dp)
                )
            }
        } else {
            Text(
                text = "Kode 6 digit telah dikirim ke ${uiState.recoveryEmail}",
                color = AuthTextMuted,
                fontSize = 12.sp,
                textAlign = TextAlign.Center,
                modifier = Modifier.padding(top = 6.dp, bottom = 20.dp)
            )

            if (uiState.errorMsg.isNotBlank()) {
                CamHubErrorBanner(message = uiState.errorMsg)
                Spacer(modifier = Modifier.height(14.dp))
            }

            // 6 Kotak Input Digit OTP
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                for (index in 0 until 6) {
                    var isFocused by remember { mutableStateOf(false) }
                    val digit = uiState.otpDigits.getOrElse(index) { "" }

                    BasicTextField(
                        value = digit,
                        onValueChange = { rawValue ->
                            val digitsOnly = rawValue.filter { it.isDigit() }
                            viewModel.onOtpDigitChange(index, rawValue)
                            if (digitsOnly.length > 1) {
                                val nextIdx = minOf(digitsOnly.length, 5)
                                runCatching { focusRequesters[nextIdx].requestFocus() }
                            } else if (digitsOnly.isNotEmpty() && index < 5) {
                                runCatching { focusRequesters[index + 1].requestFocus() }
                            }
                        },
                        enabled = !uiState.isVerifyingOtp,
                        singleLine = true,
                        cursorBrush = SolidColor(AuthOrange),
                        textStyle = TextStyle(
                            color = AuthTextPrimary,
                            fontSize = 18.sp,
                            fontWeight = FontWeight.ExtraBold,
                            textAlign = TextAlign.Center
                        ),
                        keyboardOptions = KeyboardOptions(
                            keyboardType = KeyboardType.NumberPassword,
                            imeAction = if (index == 5) ImeAction.Done else ImeAction.Next
                        ),
                        keyboardActions = KeyboardActions(
                            onDone = {
                                focusManager.clearFocus()
                                viewModel.handleVerifyOtp()
                            }
                        ),
                        modifier = Modifier
                            .weight(1f)
                            .height(52.dp)
                            .focusRequester(focusRequesters[index])
                            .onFocusChanged { isFocused = it.isFocused }
                            .onPreviewKeyEvent { event ->
                                if (event.type == KeyEventType.KeyDown &&
                                    event.key == Key.Backspace &&
                                    digit.isEmpty() &&
                                    index > 0
                                ) {
                                    viewModel.onOtpDigitChange(index - 1, "")
                                    runCatching { focusRequesters[index - 1].requestFocus() }
                                    true
                                } else {
                                    false
                                }
                            },
                        decorationBox = { innerTextField ->
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(if (isFocused) AuthInputFocusBg else AuthInputBg)
                                    .border(
                                        width = if (isFocused) 1.5.dp else 1.dp,
                                        color = if (isFocused) AuthOrange else AuthBorderSubtle,
                                        shape = RoundedCornerShape(14.dp)
                                    )
                            ) {
                                innerTextField()
                            }
                        }
                    )
                }
            }

            // Tombol Kirim Ulang OTP + Hitung Mundur
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center,
                modifier = Modifier
                    .padding(top = 14.dp, bottom = 20.dp)
                    .clickable(enabled = uiState.otpCooldown == 0 && !uiState.isResendingOtp) {
                        viewModel.handleResendOtp()
                    }
                    .padding(vertical = 4.dp, horizontal = 8.dp)
            ) {
                if (uiState.isResendingOtp) {
                    CircularProgressIndicator(
                        color = Color(0xFFFB923C),
                        strokeWidth = 2.dp,
                        modifier = Modifier.size(14.dp)
                    )
                } else {
                    Icon(
                        imageVector = Icons.Default.Refresh,
                        contentDescription = null,
                        tint = if (uiState.otpCooldown > 0) Color(0xFF78716C) else Color(0xFFFB923C),
                        modifier = Modifier.size(15.dp)
                    )
                }
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = if (uiState.otpCooldown > 0) {
                        "Kirim ulang kode dalam ${uiState.otpCooldown}d"
                    } else {
                        "Tidak menerima email? Kirim ulang"
                    },
                    color = if (uiState.otpCooldown > 0) Color(0xFF78716C) else Color(0xFFFB923C),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold
                )
            }

            val isOtpComplete = uiState.otpDigits.joinToString("").length == 6
            CamHubPrimaryButton(
                text = "Verifikasi Kode OTP",
                onClick = {
                    focusManager.clearFocus()
                    viewModel.handleVerifyOtp()
                },
                enabled = isOtpComplete && !uiState.isVerifyingOtp,
                isLoading = uiState.isVerifyingOtp,
                trailingIcon = Icons.Default.Shield
            )
        }
    }
}

@Composable
fun ResetFormContent(
    uiState: AuthUiState,
    viewModel: AuthViewModel
) {
    val focusManager = LocalFocusManager.current

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        CamHubLogoBadge()
        Spacer(modifier = Modifier.height(14.dp))
        Text(
            text = "Sandi Baru",
            color = AuthTextPrimary,
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Silakan buat kata sandi baru untuk akun Anda.",
            color = AuthTextMuted,
            fontSize = 12.sp,
            modifier = Modifier.padding(top = 4.dp, bottom = 20.dp)
        )

        if (uiState.errorMsg.isNotBlank()) {
            CamHubErrorBanner(message = uiState.errorMsg)
            Spacer(modifier = Modifier.height(14.dp))
        }

        CamHubLabeledInput(
            label = "Kata Sandi Baru",
            value = uiState.newPassword,
            onValueChange = viewModel::onNewPasswordChange,
            placeholder = "Minimal 6 karakter",
            leadingIcon = Icons.Default.Lock,
            enabled = !uiState.isSavingPassword,
            visualTransformation = if (uiState.showResetPassword) VisualTransformation.None else PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(
                keyboardType = KeyboardType.Password,
                imeAction = ImeAction.Next
            )
        )

        Spacer(modifier = Modifier.height(14.dp))

        CamHubLabeledInput(
            label = "Ulangi Sandi Baru",
            value = uiState.confirmPassword,
            onValueChange = viewModel::onConfirmPasswordChange,
            placeholder = "Ketik ulang sandi",
            leadingIcon = Icons.Default.Lock,
            enabled = !uiState.isSavingPassword,
            visualTransformation = if (uiState.showResetPassword) VisualTransformation.None else PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(
                keyboardType = KeyboardType.Password,
                imeAction = ImeAction.Done
            ),
            keyboardActions = KeyboardActions(
                onDone = {
                    focusManager.clearFocus()
                    viewModel.handleSaveNewPassword()
                }
            )
        )

        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 8.dp)
                .clickable { viewModel.toggleShowResetPassword() }
        ) {
            Checkbox(
                checked = uiState.showResetPassword,
                onCheckedChange = { viewModel.toggleShowResetPassword() },
                colors = CheckboxDefaults.colors(
                    checkedColor = AuthOrange,
                    uncheckedColor = AuthTextMuted,
                    checkmarkColor = Color.White
                )
            )
            Text(
                text = "Tampilkan sandi",
                color = AuthTextMuted,
                fontSize = 12.sp
            )
        }

        Spacer(modifier = Modifier.height(8.dp))

        CamHubPrimaryButton(
            text = "Simpan Sandi & Masuk",
            onClick = {
                focusManager.clearFocus()
                viewModel.handleSaveNewPassword()
            },
            enabled = !uiState.isSavingPassword,
            isLoading = uiState.isSavingPassword,
            trailingIcon = Icons.Default.Check
        )
    }
}
