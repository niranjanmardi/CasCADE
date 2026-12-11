package com.isaisambavam.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val ISAISambavamAccentRed = Color(0xFFFA2D48)

val ISAISambavamDarkColors = darkColorScheme(
    primary = Color.White,
    onPrimary = Color.Black,
    secondary = ISAISambavamAccentRed,
    onSecondary = Color.White,
    background = Color(0xFF0D0D12),
    onBackground = Color.White,
    surface = Color(0xFF15151E),
    onSurface = Color.White,
    surfaceVariant = Color(0xFF20202C),
    onSurfaceVariant = Color(0xFF9898A6),
    outline = Color(0xFF2E2E3D),
)

val ISAISambavamAmoledColors = darkColorScheme(
    primary = Color.White,
    onPrimary = Color.Black,
    secondary = ISAISambavamAccentRed,
    onSecondary = Color.White,
    background = Color.Black,
    onBackground = Color.White,
    surface = Color(0xFF070709),
    onSurface = Color.White,
    surfaceVariant = Color(0xFF141418),
    onSurfaceVariant = Color(0xFF8E8E93),
    outline = Color(0xFF222228),
)

val ISAISambavamLightColors = lightColorScheme(
    primary = Color(0xFF111116),
    onPrimary = Color.White,
    secondary = Color(0xFFE11D48),
    onSecondary = Color.White,
    background = Color(0xFFFAFAFC),
    onBackground = Color(0xFF111116),
    surface = Color.White,
    onSurface = Color(0xFF111116),
    surfaceVariant = Color(0xFFF1F1F6),
    onSurfaceVariant = Color(0xFF6B6B76),
    outline = Color(0xFFE4E4EC),
)

private val ISAISambavamTypography = Typography(
    displayLarge = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.W800, fontSize = 34.sp, letterSpacing = (-0.5).sp),
    headlineLarge = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.W800, fontSize = 30.sp, letterSpacing = (-0.4).sp),
    headlineMedium = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.W700, fontSize = 22.sp, letterSpacing = (-0.25).sp),
    titleLarge = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.W700, fontSize = 20.sp, letterSpacing = (-0.2).sp),
    titleMedium = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.W600, fontSize = 16.sp, letterSpacing = 0.05.sp),
    bodyLarge = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.W400, fontSize = 16.sp, letterSpacing = 0.2.sp),
    bodyMedium = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.W400, fontSize = 14.sp, letterSpacing = 0.3.sp),
    labelMedium = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.W600, fontSize = 12.sp, letterSpacing = 0.25.sp),
    labelSmall = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.W600, fontSize = 11.sp, letterSpacing = 0.3.sp),
)

@Composable
fun ISAISambavamTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    amoled: Boolean = false,
    content: @Composable () -> Unit,
) {
    val colors = when {
        darkTheme && amoled -> ISAISambavamAmoledColors
        darkTheme -> ISAISambavamDarkColors
        else -> ISAISambavamLightColors
    }
    MaterialTheme(
        colorScheme = colors,
        typography = ISAISambavamTypography,
        content = content,
    )
}
