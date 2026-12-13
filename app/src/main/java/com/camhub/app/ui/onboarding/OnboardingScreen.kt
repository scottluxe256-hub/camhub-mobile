package com.camhub.app.ui.onboarding

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AddPhotoAlternate
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Tag
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bumptech.glide.integration.compose.ExperimentalGlideComposeApi
import com.bumptech.glide.integration.compose.GlideImage
import com.camhub.app.logics.auth.AuthUiState
import com.camhub.app.logics.auth.AuthViewModel
import com.camhub.app.ui.auth.AuthCardBg
import com.camhub.app.ui.auth.AuthInputBg
import com.camhub.app.ui.auth.AuthOrange
import com.camhub.app.ui.auth.AuthTextMuted
import com.camhub.app.ui.auth.AuthTextPrimary
import com.camhub.app.ui.auth.CamHubErrorBanner
import com.camhub.app.ui.auth.CamHubLabeledInput
import com.camhub.app.ui.auth.CamHubPrimaryButton
import com.camhub.app.ui.theme.CamHubBlack

@OptIn(ExperimentalGlideComposeApi::class)
@Composable
fun OnboardingScreen(
    uiState: AuthUiState,
    viewModel: AuthViewModel
) {
    val context = LocalContext.current
    val focusManager = LocalFocusManager.current

    val photoPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            viewModel.onPhotoSelected(uri)
        }
    }

    val progressFraction by animateFloatAsState(
        targetValue = if (uiState.onboardingStep == 1) 0.5f else 1.0f,
        animationSpec = tween(durationMillis = 450),
        label = "onboarding_progress"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(CamHubBlack)
            .statusBarsPadding()
            .navigationBarsPadding()
            .imePadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 24.dp, vertical = 24.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(36.dp))
                .background(AuthCardBg)
                .border(1.dp, Color.White.copy(alpha = 0.15f), RoundedCornerShape(36.dp))
        ) {
            // Bilah Progres Atas (50% -> 100%)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .background(Color.White.copy(alpha = 0.10f))
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth(progressFraction)
                        .fillMaxHeight()
                        .background(AuthOrange)
                )
            }

            Box(modifier = Modifier.padding(horizontal = 28.dp, vertical = 32.dp)) {
                AnimatedContent(
                    targetState = uiState.onboardingStep,
                    transitionSpec = {
                        val dir = if (targetState == 2) 1 else -1
                        (fadeIn() + slideInHorizontally { dir * 40 }) togetherWith
                            (fadeOut() + slideOutHorizontally { -dir * 40 })
                    },
                    label = "onboarding_step_content"
                ) { step ->
                    if (step == 1) {
                        Column(modifier = Modifier.fillMaxWidth()) {
                            Text(
                                text = "Data Akademik",
                                color = AuthTextPrimary,
                                fontSize = 24.sp,
                                fontWeight = FontWeight.Black
                            )
                            Text(
                                text = "Lengkapi identitasmu sesuai absensi sekolah untuk memvalidasi peminjaman.",
                                color = AuthTextMuted,
                                fontSize = 12.sp,
                                lineHeight = 17.sp,
                                modifier = Modifier.padding(top = 6.dp, bottom = 22.dp)
                            )

                            if (uiState.errorMsg.isNotBlank()) {
                                CamHubErrorBanner(message = uiState.errorMsg)
                                Spacer(modifier = Modifier.height(14.dp))
                            }

                            CamHubLabeledInput(
                                label = "Nama Lengkap",
                                value = uiState.namaLengkap,
                                onValueChange = viewModel::onNamaChange,
                                placeholder = "Sesuai Absen",
                                leadingIcon = Icons.Default.Person,
                                keyboardOptions = KeyboardOptions(
                                    capitalization = KeyboardCapitalization.Words,
                                    imeAction = ImeAction.Next
                                )
                            )

                            Spacer(modifier = Modifier.height(14.dp))

                            CamHubLabeledInput(
                                label = "NIS (Nomor Induk)",
                                value = uiState.nis,
                                onValueChange = viewModel::onNisChange,
                                placeholder = "Contoh: 10293847",
                                leadingIcon = Icons.Default.Tag,
                                keyboardOptions = KeyboardOptions(
                                    keyboardType = KeyboardType.Number,
                                    imeAction = ImeAction.Next
                                )
                            )

                            Spacer(modifier = Modifier.height(14.dp))

                            CamHubLabeledInput(
                                label = "Kelas",
                                value = uiState.kelas,
                                onValueChange = viewModel::onKelasChange,
                                placeholder = "Contoh: XII MM 1",
                                leadingIcon = Icons.Default.School,
                                keyboardOptions = KeyboardOptions(
                                    capitalization = KeyboardCapitalization.Characters,
                                    imeAction = ImeAction.Done
                                )
                            )

                            Spacer(modifier = Modifier.height(26.dp))

                            CamHubPrimaryButton(
                                text = "Berikutnya",
                                onClick = {
                                    focusManager.clearFocus()
                                    viewModel.handleOnboardingNext()
                                }
                            )
                        }
                    } else {
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(bottom = 8.dp),
                                horizontalArrangement = Arrangement.Start
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier
                                        .clip(CircleShape)
                                        .clickable(enabled = !uiState.isSavingOnboarding) {
                                            viewModel.handleOnboardingBack()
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
                                        text = "KEMBALI",
                                        color = AuthTextMuted,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }

                            Text(
                                text = "Foto Profil",
                                color = AuthTextPrimary,
                                fontSize = 24.sp,
                                fontWeight = FontWeight.Black,
                                textAlign = TextAlign.Center
                            )
                            Text(
                                text = "Tambahkan foto wajahmu agar admin mudah mengenali saat pengambilan alat.",
                                color = AuthTextMuted,
                                fontSize = 12.sp,
                                lineHeight = 17.sp,
                                textAlign = TextAlign.Center,
                                modifier = Modifier.padding(top = 6.dp, bottom = 26.dp)
                            )

                            if (uiState.errorMsg.isNotBlank()) {
                                CamHubErrorBanner(message = uiState.errorMsg)
                                Spacer(modifier = Modifier.height(16.dp))
                            }

                            // Bingkai Avatar 144dp + Tombol Pilih Foto
                            Box(
                                contentAlignment = Alignment.BottomEnd,
                                modifier = Modifier
                                    .padding(bottom = 28.dp)
                                    .clickable(enabled = !uiState.isSavingOnboarding) {
                                        photoPickerLauncher.launch(
                                            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                                        )
                                    }
                            ) {
                                Box(
                                    contentAlignment = Alignment.Center,
                                    modifier = Modifier
                                        .size(144.dp)
                                        .clip(CircleShape)
                                        .background(AuthInputBg)
                                        .border(4.dp, AuthOrange.copy(alpha = 0.28f), CircleShape)
                                ) {
                                    if (uiState.photoUri != null) {
                                        GlideImage(
                                            model = uiState.photoUri,
                                            contentDescription = "Preview Foto Profil",
                                            contentScale = ContentScale.Crop,
                                            modifier = Modifier.fillMaxSize()
                                        )
                                    } else {
                                        Icon(
                                            imageVector = Icons.Default.Person,
                                            contentDescription = null,
                                            tint = Color(0xFF57534E),
                                            modifier = Modifier.size(56.dp)
                                        )
                                    }
                                }

                                Box(
                                    contentAlignment = Alignment.Center,
                                    modifier = Modifier
                                        .size(40.dp)
                                        .clip(CircleShape)
                                        .background(AuthOrange)
                                        .border(3.dp, AuthCardBg, CircleShape)
                                ) {
                                    Icon(
                                        imageVector = if (uiState.photoUri != null) Icons.Default.CameraAlt else Icons.Default.AddPhotoAlternate,
                                        contentDescription = "Pilih Foto",
                                        tint = Color.White,
                                        modifier = Modifier.size(18.dp)
                                    )
                                }
                            }

                            CamHubPrimaryButton(
                                text = "Simpan & Selesai",
                                onClick = {
                                    viewModel.handleFinalizeOnboarding(context = context, skipPhoto = false)
                                },
                                enabled = uiState.photoUri != null && !uiState.isSavingOnboarding,
                                isLoading = uiState.isSavingOnboarding
                            )

                            Spacer(modifier = Modifier.height(10.dp))

                            Button(
                                onClick = {
                                    viewModel.handleFinalizeOnboarding(context = context, skipPhoto = true)
                                },
                                enabled = !uiState.isSavingOnboarding,
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color.Transparent,
                                    contentColor = AuthTextMuted,
                                    disabledContainerColor = Color.Transparent,
                                    disabledContentColor = AuthTextMuted.copy(alpha = 0.5f)
                                ),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(
                                    text = "Lewati Langkah Ini",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
