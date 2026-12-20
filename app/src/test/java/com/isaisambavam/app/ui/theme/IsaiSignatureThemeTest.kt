package com.isaisambavam.app.ui.theme

import androidx.compose.ui.graphics.Color
import com.isaisambavam.app.data.settings.AppSettings
import com.isaisambavam.app.data.settings.ThemeMode
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class IsaiSignatureThemeTest {

    @Test
    fun firstTimeDefaultThemeIsLightAndLiquidGlassEnabled() {
        assertEquals(ThemeMode.LIGHT, AppSettings.themeMode.value)
        assertTrue(AppSettings.liquidGlass.value)
    }

    @Test
    fun lightSignaturePaletteMatchesSpecificationTokens() {
        assertEquals(Color(0xFFFF6B00), IsaiSignatureLightColors.primary)
        assertEquals(Color(0xFFFF3B30), IsaiSignatureLightColors.secondary)
        assertEquals(Color(0xFFFF9500), IsaiSignatureLightColors.tertiary)
        assertEquals(Color(0xFFFFF7F2), IsaiSignatureLightColors.background)
        assertEquals(Color(0xFFFFFFFF), IsaiSignatureLightColors.surface)
        assertEquals(Color(0xFFD62828), IsaiSignatureLightColors.error)
        assertEquals(Color(0xFF1C1C1E), IsaiSignatureLightColors.onSurface)
        assertEquals(Color(0xFF666666), IsaiSignatureLightColors.onSurfaceVariant)
    }

    @Test
    fun darkSignaturePalettePreservesSignatureAccentsAndContrast() {
        assertEquals(IsaiSignatureTokens.PrimaryDark, IsaiSignatureDarkColors.primary)
        assertEquals(IsaiSignatureTokens.SecondaryDark, IsaiSignatureDarkColors.secondary)
        assertEquals(IsaiSignatureTokens.BackgroundDark, IsaiSignatureDarkColors.background)
        assertEquals(IsaiSignatureTokens.SurfaceDark, IsaiSignatureDarkColors.surface)
        assertEquals(Color(0xFFF8E3D6), IsaiSignatureLightColors.surfaceContainerHigh)
        assertEquals(Color(0xFF2E201B), IsaiSignatureDarkColors.surfaceContainerHigh)
    }

    @Test
    fun exactlyFourThemeModesExistAndMigrateSafely() {
        assertEquals(
            listOf(ThemeMode.LIGHT, ThemeMode.DARK, ThemeMode.AMOLED, ThemeMode.SYSTEM),
            ThemeMode.entries,
        )
        assertTrue(ThemeMode.LIGHT.isSignature)
        assertTrue(ThemeMode.DARK.isSignature)
        assertTrue(ThemeMode.SYSTEM.isSignature)
        assertFalse(ThemeMode.AMOLED.isSignature)

        assertEquals(ThemeMode.LIGHT, ThemeMode.migrate("LIGHT"))
        assertEquals(ThemeMode.LIGHT, ThemeMode.migrate("ISAI_SIGNATURE_LIGHT"))
        assertEquals(ThemeMode.DARK, ThemeMode.migrate("DARK"))
        assertEquals(ThemeMode.DARK, ThemeMode.migrate("ISAI_SIGNATURE_DARK"))
        assertEquals(ThemeMode.AMOLED, ThemeMode.migrate("AMOLED"))
        assertEquals(ThemeMode.SYSTEM, ThemeMode.migrate("SYSTEM"))
        assertEquals(ThemeMode.SYSTEM, ThemeMode.migrate("UNKNOWN_VALUE"))
        assertEquals(ThemeMode.SYSTEM, ThemeMode.migrate(null))
    }
}
