package com.camhub.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val CamHubDarkColorScheme = darkColorScheme(
    primary = CamHubOrange,
    onPrimary = CamHubBlack,
    background = CamHubBlack,
    onBackground = CamHubTextPrimary,
    surface = CamHubSurface,
    onSurface = CamHubTextPrimary,
    surfaceVariant = CamHubSurfaceVariant,
    onSurfaceVariant = CamHubTextSecondary,
    outline = CamHubBorder
)

@Composable
fun CamHubTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = CamHubDarkColorScheme,
        content = content
    )
}
