package com.isaisambavam.app.ui.theme

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

/**
 * Centralized ISAI Signature palette tokens (white, red, and warm orange).
 */
object IsaiSignatureTokens {
    val Primary = Color(0xFFFF6B00)
    val Secondary = Color(0xFFFF3B30)
    val Accent = Color(0xFFFF9500)
    val BackgroundLight = Color(0xFFFFF7F2)
    val SurfaceLight = Color(0xFFFFFFFF)
    val SurfaceVariantLight = Color(0xFFF9ECE5)
    val DeepAccent = Color(0xFFD62828)
    val PrimaryTextLight = Color(0xFF1C1C1E)
    val SecondaryTextLight = Color(0xFF666666)
    val OutlineLight = Color(0xFFEAD9CF)

    val PrimaryDark = Color(0xFFFF7A1A)
    val SecondaryDark = Color(0xFFFF4D42)
    val AccentDark = Color(0xFFFFA526)
    val BackgroundDark = Color(0xFF120C0A)
    val SurfaceDark = Color(0xFF1C1411)
    val SurfaceVariantDark = Color(0xFF2B1E19)
    val PrimaryTextDark = Color(0xFFFBF6F3)
    val SecondaryTextDark = Color(0xFFC2B2AA)
    val OutlineDark = Color(0xFF3F2E27)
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
    outline = IsaiSignatureTokens.OutlineLight,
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
    outline = IsaiSignatureTokens.OutlineDark,
    error = Color(0xFFFF5A52),
    onError = Color(0xFF280001),
)

/**
 * Lightweight, non-animated gradient backdrop for ISAI Signature themes.
 * Caches color-stop lists across recompositions and automatically degrades
 * to a flat [MaterialTheme.colorScheme.background] when disabled or under
 * reduced visual effects.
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

    val topGlow = remember(darkTheme) {
        if (darkTheme) {
            listOf(
                IsaiSignatureTokens.PrimaryDark.copy(alpha = 0.16f),
                IsaiSignatureTokens.AccentDark.copy(alpha = 0.06f),
                Color.Transparent,
            )
        } else {
            listOf(
                IsaiSignatureTokens.Accent.copy(alpha = 0.14f),
                IsaiSignatureTokens.Primary.copy(alpha = 0.06f),
                Color.Transparent,
            )
        }
    }
    val bottomGlow = remember(darkTheme) {
        if (darkTheme) {
            listOf(
                IsaiSignatureTokens.DeepAccent.copy(alpha = 0.15f),
                IsaiSignatureTokens.SecondaryDark.copy(alpha = 0.05f),
                Color.Transparent,
            )
        } else {
            listOf(
                IsaiSignatureTokens.Secondary.copy(alpha = 0.11f),
                IsaiSignatureTokens.DeepAccent.copy(alpha = 0.04f),
                Color.Transparent,
            )
        }
    }

    Canvas(modifier = modifier) {
        val w = size.width
        val h = size.height
        val maxDim = maxOf(w, h)
        drawRect(color = baseColor)
        drawRect(
            brush = Brush.radialGradient(
                colors = topGlow,
                center = Offset(w * 0.85f, h * 0.08f),
                radius = maxDim * 0.65f,
            ),
        )
        drawRect(
            brush = Brush.radialGradient(
                colors = bottomGlow,
                center = Offset(w * 0.12f, h * 0.90f),
                radius = maxDim * 0.60f,
            ),
        )
    }
}
