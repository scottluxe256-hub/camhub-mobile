package com.camhub.app

import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.camhub.app.data.remote.SupabaseProvider
import com.camhub.app.logics.auth.AuthGateState
import com.camhub.app.logics.auth.AuthViewModel
import com.camhub.app.ui.auth.AuthCardBg
import com.camhub.app.ui.auth.AuthOrange
import com.camhub.app.ui.auth.AuthScreen
import com.camhub.app.ui.auth.CamHubPrimaryButton
import com.camhub.app.ui.intro.IntroScreen
import com.camhub.app.ui.onboarding.OnboardingScreen
import com.camhub.app.ui.theme.CamHubBlack
import com.camhub.app.ui.theme.CamHubTextPrimary
import com.camhub.app.ui.theme.CamHubTextSecondary
import com.camhub.app.ui.theme.CamHubTheme
import io.github.jan.supabase.auth.auth
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT)
        )

        setContent {
            CamHubTheme {
                var showIntro by rememberSaveable { mutableStateOf(true) }
                val authViewModel: AuthViewModel = viewModel()
                val uiState by authViewModel.uiState.collectAsState()
                val scope = rememberCoroutineScope()

                LaunchedEffect(uiState.toastMessage) {
                    if (uiState.toastMessage != null) {
                        delay(2800L)
                        authViewModel.clearToast()
                    }
                }

                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(CamHubBlack)
                ) {
                    Crossfade(
                        targetState = showIntro,
                        animationSpec = tween(durationMillis = 350),
                        label = "intro_to_app_transition"
                    ) { isIntro ->
                        if (isIntro) {
                            IntroScreen(
                                onIntroFinished = { showIntro = false }
                            )
                        } else {
                            when (val gate = uiState.gateState) {
                                is AuthGateState.Checking -> {
                                    Box(
                                        modifier = Modifier.fillMaxSize(),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        CircularProgressIndicator(color = AuthOrange)
                                    }
                                }

                                is AuthGateState.Unauthenticated -> {
                                    AuthScreen(
                                        uiState = uiState,
                                        viewModel = authViewModel
                                    )
                                }

                                is AuthGateState.NeedsOnboarding -> {
                                    OnboardingScreen(
                                        uiState = uiState,
                                        viewModel = authViewModel
                                    )
                                }

                                is AuthGateState.AuthenticatedReady -> {
                                    // Gerbang siap menuju Katalog Alat (tahap berikutnya)
                                    Column(
                                        modifier = Modifier
                                            .fillMaxSize()
                                            .padding(horizontal = 28.dp),
                                        verticalArrangement = Arrangement.Center,
                                        horizontalAlignment = Alignment.CenterHorizontally
                                    ) {
                                        Text(
                                            text = "Halo, ${gate.profile.namaLengkap ?: "Siswa"}!",
                                            color = CamHubTextPrimary,
                                            fontSize = 22.sp,
                                            fontWeight = FontWeight.Bold,
                                            textAlign = TextAlign.Center
                                        )
                                        Spacer(modifier = Modifier.height(6.dp))
                                        Text(
                                            text = "NIS ${gate.profile.nis ?: "-"} • ${gate.profile.kelas ?: "-"}",
                                            color = CamHubTextSecondary,
                                            fontSize = 13.sp
                                        )
                                        Spacer(modifier = Modifier.height(28.dp))
                                        CamHubPrimaryButton(
                                            text = "Keluar Akun (Tes Logout)",
                                            onClick = {
                                                scope.launch {
                                                    runCatching { SupabaseProvider.client.auth.signOut() }
                                                }
                                            }
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // Toast Notifikasi Mengambang Atas
                    AnimatedVisibility(
                        visible = !showIntro && uiState.toastMessage != null,
                        enter = fadeIn() + slideInVertically { -it },
                        exit = fadeOut() + slideOutVertically { -it },
                        modifier = Modifier
                            .align(Alignment.TopCenter)
                            .statusBarsPadding()
                            .padding(top = 12.dp, start = 20.dp, end = 20.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(AuthCardBg)
                                .border(1.dp, AuthOrange.copy(alpha = 0.45f), CircleShape)
                                .padding(horizontal = 18.dp, vertical = 10.dp)
                        ) {
                            Text(
                                text = uiState.toastMessage.orEmpty(),
                                color = CamHubTextPrimary,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                textAlign = TextAlign.Center
                            )
                        }
                    }
                }
            }
        }
    }
}
