package com.isaisambavam.app.ui.theme

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope

/**
 * Centralized ISAI Signature palette tokens (white, red, and warm orange).
 */
object IsaiSignatureTokens {
    val Primary = Color(0xFFFF6B00)
    val Secondary = Color(0xFFFF3B30)
    val Accent = Color(0xFFFF9500)
    val BackgroundLight = Color(0xFFFFF7F2)
    val SurfaceLight = Color(0xFFFFFFFF)
    val SurfaceVariantLight = Color(0xFFFCEFE7)
    val DeepAccent = Color(0xFFD62828)
    val PrimaryTextLight = Color(0xFF1C1C1E)
    val SecondaryTextLight = Color(0xFF666666)
    val OutlineLight = Color(0xFFEBD4C6)

    val PrimaryDark = Color(0xFFFF7A1A)
    val SecondaryDark = Color(0xFFFF4D42)
    val AccentDark = Color(0xFFFFA526)
    val BackgroundDark = Color(0xFF120C0A)
    val SurfaceDark = Color(0xFF1C1411)
    val SurfaceVariantDark = Color(0xFF2B1E19)
    val PrimaryTextDark = Color(0xFFFBF6F3)
    val SecondaryTextDark = Color(0xFFC2B2AA)
    val OutlineDark = Color(0xFF432F26)
}

val IsaiSignatureLightColors: ColorScheme = lightColorScheme(
    primary = IsaiSignatureTokens.Primary,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFFFE4D2),
    onPrimaryContainer = Color(0xFF3A1400),
    secondary = IsaiSignatureTokens.Secondary,
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFFFDAD6),
    onSecondaryContainer = Color(0xFF410002),
    tertiary = IsaiSignatureTokens.Accent,
    onTertiary = IsaiSignatureTokens.PrimaryTextLight,
    background = IsaiSignatureTokens.BackgroundLight,
    onBackground = IsaiSignatureTokens.PrimaryTextLight,
    surface = IsaiSignatureTokens.SurfaceLight,
    onSurface = IsaiSignatureTokens.PrimaryTextLight,
    surfaceVariant = IsaiSignatureTokens.SurfaceVariantLight,
    onSurfaceVariant = IsaiSignatureTokens.SecondaryTextLight,
    surfaceTint = IsaiSignatureTokens.Primary,
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = Color(0xFFFFF5EE),
    surfaceContainer = Color(0xFFFCECE3),
    surfaceContainerHigh = Color(0xFFF8E3D6),
    surfaceContainerHighest = Color(0xFFF3DACB),
    outline = IsaiSignatureTokens.OutlineLight,
    outlineVariant = Color(0xFFF4E4DA),
    error = IsaiSignatureTokens.DeepAccent,
    onError = Color.White,
)

val IsaiSignatureDarkColors: ColorScheme = darkColorScheme(
    primary = IsaiSignatureTokens.PrimaryDark,
    onPrimary = Color(0xFF1C0900),
    primaryContainer = Color(0xFF4D1E00),
    onPrimaryContainer = Color(0xFFFFDCC4),
    secondary = IsaiSignatureTokens.SecondaryDark,
    onSecondary = Color.White,
    secondaryContainer = Color(0xFF5C1111),
    onSecondaryContainer = Color(0xFFFFDAD6),
    tertiary = IsaiSignatureTokens.AccentDark,
    onTertiary = Color(0xFF1C1C1E),
    background = IsaiSignatureTokens.BackgroundDark,
    onBackground = IsaiSignatureTokens.PrimaryTextDark,
    surface = IsaiSignatureTokens.SurfaceDark,
    onSurface = IsaiSignatureTokens.PrimaryTextDark,
    surfaceVariant = IsaiSignatureTokens.SurfaceVariantDark,
    onSurfaceVariant = IsaiSignatureTokens.SecondaryTextDark,
    surfaceTint = IsaiSignatureTokens.PrimaryDark,
    surfaceContainerLowest = Color(0xFF0E0907),
    surfaceContainerLow = Color(0xFF19110E),
    surfaceContainer = Color(0xFF231814),
    surfaceContainerHigh = Color(0xFF2E201B),
    surfaceContainerHighest = Color(0xFF392821),
    outline = IsaiSignatureTokens.OutlineDark,
    outlineVariant = Color(0xFF34241D),
    error = Color(0xFFFF5A52),
    onError = Color(0xFF280001),
)

private val LightTopOrangeGlow = listOf(
    Color(0xFFFFAD68).copy(alpha = 0.34f),
    IsaiSignatureTokens.Accent.copy(alpha = 0.16f),
    Color.Transparent,
)

private val LightBottomRedGlow = listOf(
    Color(0xFFFF6555).copy(alpha = 0.28f),
    IsaiSignatureTokens.Secondary.copy(alpha = 0.11f),
    Color.Transparent,
)

private val DarkTopOrangeGlow = listOf(
    IsaiSignatureTokens.PrimaryDark.copy(alpha = 0.28f),
    IsaiSignatureTokens.AccentDark.copy(alpha = 0.10f),
    Color.Transparent,
)

private val DarkBottomRedGlow = listOf(
    IsaiSignatureTokens.DeepAccent.copy(alpha = 0.28f),
    IsaiSignatureTokens.SecondaryDark.copy(alpha = 0.10f),
    Color.Transparent,
)

/**
 * Shared radial gradient wash used by both [IsaiGradientBackground] and
 * backdrop layer recorders so Liquid Glass and Haze bars sample the true signature glow.
 */
fun DrawScope.drawIsaiSignatureBackdrop(
    darkTheme: Boolean,
    gradientEnabled: Boolean,
) {
    val baseColor = if (darkTheme) IsaiSignatureTokens.BackgroundDark else IsaiSignatureTokens.BackgroundLight
    drawRect(color = baseColor)
    if (!gradientEnabled) return

    val w = size.width
    val h = size.height
    if (w <= 0f || h <= 0f) return
    val maxDim = maxOf(w, h)

    drawRect(
        brush = Brush.radialGradient(
            colors = if (darkTheme) DarkTopOrangeGlow else LightTopOrangeGlow,
            center = Offset(w * 0.10f, h * 0.08f),
            radius = maxDim * 0.85f,
        ),
    )
    drawRect(
        brush = Brush.radialGradient(
            colors = if (darkTheme) DarkBottomRedGlow else LightBottomRedGlow,
            center = Offset(w * 0.90f, h * 0.92f),
            radius = maxDim * 0.85f,
        ),
    )
}

/**
 * Lightweight, non-animated gradient backdrop for ISAI Signature themes.
 * Automatically degrades to a flat [MaterialTheme.colorScheme.background]
 * when disabled or under reduced visual effects.
 */
@Composable
fun IsaiGradientBackground(
    enabled: Boolean,
    darkTheme: Boolean,
    reduceEffects: Boolean,
    modifier: Modifier = Modifier,
) {
    val baseColor = MaterialTheme.colorScheme.background
    if (!enabled || reduceEffects) {
        Box(modifier = modifier.background(baseColor))
        return
    }
    Canvas(modifier = modifier) {
        drawIsaiSignatureBackdrop(darkTheme = darkTheme, gradientEnabled = true)
    }
}
