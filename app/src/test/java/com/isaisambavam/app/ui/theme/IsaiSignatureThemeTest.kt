package com.isaisambavam.app.ui.theme

import androidx.compose.ui.graphics.Color
import com.isaisambavam.app.data.settings.ThemeMode
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class IsaiSignatureThemeTest {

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
    fun themeModeIdentifiesSignaturePresetsWithoutBreakingExistingModes() {
        assertFalse(ThemeMode.SYSTEM.isSignature)
        assertFalse(ThemeMode.LIGHT.isSignature)
        assertFalse(ThemeMode.DARK.isSignature)
        assertFalse(ThemeMode.AMOLED.isSignature)
        assertTrue(ThemeMode.ISAI_SIGNATURE_LIGHT.isSignature)
        assertTrue(ThemeMode.ISAI_SIGNATURE_DARK.isSignature)
    }
}
