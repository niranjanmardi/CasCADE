package com.isaisambavam.app.ui.splash

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class IsaiSplashTest {

    @Test
    fun artworkRowsMatchRequiredCategories() {
        assertEquals(listOf("Melody", "Beats", "Chill", "Love", "Classics"), SplashArtworkCatalog.rowOneCategories)
        assertEquals(listOf("Tamil", "Lo-Fi", "Vibes", "Repeat", "Favourites"), SplashArtworkCatalog.rowTwoCategories)
        assertEquals(listOf("Night", "Retro", "Mood", "Music", "Daily"), SplashArtworkCatalog.rowThreeCategories)
        assertEquals(5, SplashArtworkCatalog.rowOne.size)
        assertEquals(5, SplashArtworkCatalog.rowTwo.size)
        assertEquals(5, SplashArtworkCatalog.rowThree.size)
    }

    @Test
    fun waveformHasSevenRequiredHeights() {
        assertEquals(listOf(13, 25, 38, 50, 34, 23, 12), SplashWaveformHeightsDp)
    }

    @Test
    fun timelinePhasesMatchSpecified3200msSequence() {
        assertEquals(3200f, SplashTimeline.TOTAL_DURATION_MS, 0.01f)

        // Phase 1: 0..1300 ms carousel entry, scroll acceleration, shrink and fade out
        assertEquals(0f, SplashTimeline.carouselAlpha(0f), 0.01f)
        assertEquals(1f, SplashTimeline.carouselAlpha(450f), 0.01f)
        assertEquals(1f, SplashTimeline.carouselScale(450f), 0.01f)
        assertTrue(SplashTimeline.carouselTravel(900f) > SplashTimeline.carouselTravel(250f))
        assertTrue(SplashTimeline.carouselScale(1150f) < 1f)
        assertEquals(0f, SplashTimeline.carouselAlpha(1300f), 0.01f)

        // Phase 2: 1300..1800 ms MUSIC. upward reveal and exit
        assertEquals(0f, SplashTimeline.musicAlpha(1299f), 0.01f)
        assertEquals(1f, SplashTimeline.musicAlpha(1550f), 0.01f)
        assertEquals(0f, SplashTimeline.musicTranslationFactor(1550f), 0.01f)
        assertEquals(0f, SplashTimeline.musicAlpha(1800f), 0.01f)

        // Phase 3: 1800..2300 ms ISAI SAMBAVAM pop overshoot (0.45 -> 1.09 -> 1.0)
        assertEquals(0.45f, SplashTimeline.logoScale(1800f), 0.01f)
        assertTrue(SplashTimeline.logoScale(2070f) > 1.05f)
        assertEquals(1.0f, SplashTimeline.logoScale(2300f), 0.01f)
        assertEquals(1.0f, SplashTimeline.logoAlpha(2300f), 0.01f)

        // Phase 4: 2300..2800 ms by Niranjan upward fade-in
        assertEquals(0f, SplashTimeline.byNiranjanAlpha(2299f), 0.01f)
        assertEquals(1f, SplashTimeline.byNiranjanTranslationFactor(2300f), 0.01f)
        assertEquals(1f, SplashTimeline.byNiranjanAlpha(2800f), 0.01f)
        assertEquals(0f, SplashTimeline.byNiranjanTranslationFactor(2800f), 0.01f)

        // Waveform motion stops smoothly before final exit
        assertEquals(1f, SplashTimeline.waveformBarScaleY(2850f, 3), 0.001f)

        // Phase 5: 2800..3200 ms final hold + Home crossfade
        assertEquals(1f, SplashTimeline.overlayAlpha(2900f), 0.01f)
        assertEquals(0f, SplashTimeline.overlayAlpha(3200f), 0.01f)
    }
}
