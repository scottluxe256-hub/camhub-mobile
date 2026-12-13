package com.camhub.app.ui.auth

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bumptech.glide.integration.compose.ExperimentalGlideComposeApi
import com.bumptech.glide.integration.compose.GlideImage
import com.camhub.app.logics.auth.AUTH_VIEW_CONTENT
import com.camhub.app.logics.auth.AuthUiState
import com.camhub.app.logics.auth.AuthView
import com.camhub.app.logics.auth.AuthViewModel
import com.camhub.app.ui.theme.CamHubBlack

@OptIn(ExperimentalGlideComposeApi::class)
@Composable
fun AuthScreen(
    uiState: AuthUiState,
    viewModel: AuthViewModel
) {
    val bannerContent = AUTH_VIEW_CONTENT[uiState.currentView] ?: AUTH_VIEW_CONTENT.getValue(AuthView.LOGIN)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CamHubBlack)
            .imePadding()
            .verticalScroll(rememberScrollState())
    ) {
        // ================= BANNER GAMBAR ATAS =================
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(235.dp)
                .clip(RoundedCornerShape(bottomStart = 40.dp, bottomEnd = 40.dp))
                .border(
                    width = 1.dp,
                    color = Color.White.copy(alpha = 0.12f),
                    shape = RoundedCornerShape(bottomStart = 40.dp, bottomEnd = 40.dp)
                ),
            contentAlignment = Alignment.Center
        ) {
            GlideImage(
                model = "file:///android_asset/sessions2.avif",
                contentDescription = "Multimedia Studio",
                contentScale = ContentScale.Crop,
                alpha = 0.80f,
                modifier = Modifier.fillMaxSize()
            )

            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                Color.Black.copy(alpha = 0.45f),
                                Color.Black.copy(alpha = 0.55f),
                                Color.Black.copy(alpha = 0.82f)
                            )
                        )
                    )
            )

            AnimatedContent(
                targetState = bannerContent,
                transitionSpec = {
                    (fadeIn() + slideInHorizontally { it / 6 }) togetherWith
                        (fadeOut() + slideOutHorizontally { -it / 6 })
                },
                label = "auth_banner_text",
                modifier = Modifier
                    .statusBarsPadding()
                    .padding(horizontal = 32.dp)
            ) { content ->
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = content.title,
                        color = Color.White,
                        fontSize = 21.sp,
                        fontWeight = FontWeight.Bold,
                        textAlign = TextAlign.Center,
                        lineHeight = 27.sp
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = content.desc,
                        color = Color(0xFFE7E5E4),
                        fontSize = 12.sp,
                        textAlign = TextAlign.Center,
                        lineHeight = 17.sp
                    )
                }
            }
        }

        // ================= KARTU FORMULIR DINAMIS =================
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 20.dp)
                .navigationBarsPadding()
                .clip(RoundedCornerShape(32.dp))
                .background(AuthCardBg)
                .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(32.dp))
                .padding(horizontal = 24.dp, vertical = 28.dp)
        ) {
            AnimatedContent(
                targetState = uiState.currentView,
                transitionSpec = {
                    val direction = if (targetState == AuthView.REGISTER) -1 else 1
                    (fadeIn() + slideInHorizontally { direction * 40 }) togetherWith
                        (fadeOut() + slideOutHorizontally { -direction * 40 })
                },
                label = "auth_form_transition"
            ) { activeView ->
                when (activeView) {
                    AuthView.LOGIN -> LoginFormContent(uiState = uiState, viewModel = viewModel)
                    AuthView.REGISTER -> RegisterFormContent(uiState = uiState, viewModel = viewModel)
                    AuthView.OTP -> OtpFormContent(uiState = uiState, viewModel = viewModel)
                    AuthView.RESET -> ResetFormContent(uiState = uiState, viewModel = viewModel)
                }
            }
        }
    }
}
