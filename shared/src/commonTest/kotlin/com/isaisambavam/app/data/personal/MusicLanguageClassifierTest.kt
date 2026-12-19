package com.isaisambavam.app.data.personal

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

class MusicLanguageClassifierTest {

    @Test
    fun detectsNativeScriptsWithHighConfidence() {
        val tamil = MusicLanguageClassifier.classify(title = "முன்பே வா", artist = "A. R. Rahman")
        assertEquals(MusicLanguage.TAMIL, tamil.language)
        assertEquals(ClassificationConfidence.HIGH, tamil.confidence)

        val hindi = MusicLanguageClassifier.classify(title = "तुम ही हो", artist = "Arijit Singh")
        assertEquals(MusicLanguage.HINDI, hindi.language)

        val malayalam = MusicLanguageClassifier.classify(title = "മലരേ", artist = "Vijay Yesudas")
        assertEquals(MusicLanguage.MALAYALAM, malayalam.language)

        val telugu = MusicLanguageClassifier.classify(title = "సామజవరగమన", artist = "Sid Sriram")
        assertEquals(MusicLanguage.TELUGU, telugu.language)
    }

    @Test
    fun doesNotFalselyClassifyTransliteratedTamilAsEnglish() {
        val tamilTranslit = MusicLanguageClassifier.classify(
            title = "Munbe Vaa En Anbe Vaa",
            artist = "Shreya Ghoshal",
        )
        assertNotEquals(MusicLanguage.ENGLISH, tamilTranslit.language)
        assertEquals(MusicLanguage.TAMIL, tamilTranslit.language)

        val ambiguousLatin = MusicLanguageClassifier.classify(
            title = "Vibe 77",
            artist = "K. S. Project",
        )
        assertNull(ambiguousLatin.language)
        assertEquals(ClassificationConfidence.UNKNOWN, ambiguousLatin.confidence)
    }

    @Test
    fun respectsManualTrackLanguageOverride() {
        val overridden = MusicLanguageClassifier.classify(
            title = "Track Zero",
            artist = "Unknown",
            videoId = "vid_override_1",
            overrides = mapOf("vid_override_1" to MusicLanguage.KANNADA),
        )
        assertEquals(MusicLanguage.KANNADA, overridden.language)
        assertEquals(ClassificationConfidence.HIGH, overridden.confidence)
    }

    @Test
    fun preferredAndStrictModesFilterCorrectly() {
        data class Item(val id: String, val title: String, val artist: String)

        val catalog = listOf(
            Item("1", "Midnight Dreams Tonight", "John Taylor"),
            Item("2", "Unakkenna Venum Sollu", "Harris Jayaraj"),
            Item("3", "Mystery Sound 99", "Unknown Band"),
        )

        val preferredPrefs = MusicLanguageFilterPreferences(
            selectedLanguages = setOf(MusicLanguage.TAMIL),
            mode = RecommendationLanguageMode.PREFERRED,
        )
        val preferredOrder = LanguageRecommendationFilter.filterAndRank(catalog, preferredPrefs) {
            LanguageRecommendationFilter.classifyTitleAndSubtitle(it.title, it.artist, it.id, preferredPrefs)
        }
        assertEquals("2", preferredOrder.first().id)

        val strictExcludeUnknown = preferredPrefs.copy(
            mode = RecommendationLanguageMode.SELECTED_ONLY,
            includeUnknownInStrictMode = false,
        )
        val strictOnly = LanguageRecommendationFilter.filterAndRank(catalog, strictExcludeUnknown) {
            LanguageRecommendationFilter.classifyTitleAndSubtitle(it.title, it.artist, it.id, strictExcludeUnknown)
        }
        assertEquals(listOf("2"), strictOnly.map { it.id })

        val strictWithUnknown = strictExcludeUnknown.copy(includeUnknownInStrictMode = true)
        val strictPlusUnknown = LanguageRecommendationFilter.filterAndRank(catalog, strictWithUnknown) {
            LanguageRecommendationFilter.classifyTitleAndSubtitle(it.title, it.artist, it.id, strictWithUnknown)
        }
        assertTrue(strictPlusUnknown.any { it.id == "2" })
        assertTrue(strictPlusUnknown.any { it.id == "3" })
    }

    @Test
    fun cacheSignatureChangesWhenLanguagePreferencesChange() {
        val tamilPrefs = MusicLanguageFilterPreferences(
            selectedLanguages = setOf(MusicLanguage.TAMIL),
            mode = RecommendationLanguageMode.PREFERRED,
        )
        val strictPrefs = tamilPrefs.copy(mode = RecommendationLanguageMode.SELECTED_ONLY)
        val hindiPrefs = tamilPrefs.copy(selectedLanguages = setOf(MusicLanguage.HINDI))

        assertNotEquals(tamilPrefs.cacheSignature(), strictPrefs.cacheSignature())
        assertNotEquals(tamilPrefs.cacheSignature(), hindiPrefs.cacheSignature())
        assertTrue(tamilPrefs.cacheSignature().contains("v=${MusicLanguageClassifier.CLASSIFIER_VERSION}"))
    }

    @Test
    fun bhojpuriBollywoodAndOtherChartsAreExcludedInTamilOnlyStrictMode() {
        val prefs = MusicLanguageFilterPreferences(
            selectedLanguages = setOf(MusicLanguage.TAMIL),
            mode = RecommendationLanguageMode.SELECTED_ONLY,
            includeUnknownInStrictMode = false,
        )
        val candidates = listOf(
            "Bollywood Hitlist" to "Hindi Hits",
            "Bhojpuri Top 50" to "Bhojpuri",
            "Trending K-Pop" to "Seoul",
            "Tamil Melodies" to "Kollywood",
        )
        val kept = LanguageRecommendationFilter.filterAndRank(candidates, prefs) { (title, sub) ->
            LanguageRecommendationFilter.classifyTitleAndSubtitle(title, sub, null, prefs)
        }
        assertEquals(listOf("Tamil Melodies" to "Kollywood"), kept)
    }
}
