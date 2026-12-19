package com.isaisambavam.app.data.personal

import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class OnboardingArtistPersistenceTest {

    @After
    fun tearDown() {
        PersonalProfileStore.resetOnboardingForTesting()
    }

    @Test
    fun `default state starts with onboarding incomplete and no selected artists`() {
        val state = PersonalProfileState()
        assertFalse(state.onboardingCompleted)
        assertTrue(state.selectedArtists.isEmpty())
        assertTrue(state.draftArtists.isEmpty())
        assertEquals(0, state.draftStage)
    }

    @Test
    fun `greetingForHome formats Good morning with user display name`() {
        val state = PersonalProfileState(displayName = "Niranjan", hasProfile = true)
        val (primary, _) = PersonalProfileStore.greetingForHome(state, hourOfDay = 9, seed = 0)
        assertEquals("Good morning, Niranjan", primary)
    }

    @Test
    fun `onboarding draft restores stage name age and artists before completion`() {
        val picks = listOf(
            SelectedArtist(id = "UC1", name = "Anirudh Ravichander", browseId = "UC1"),
            SelectedArtist(id = "UC2", name = "A.R. Rahman", browseId = "UC2"),
        )
        PersonalProfileStore.saveOnboardingDraft(
            stage = 3,
            name = "Niranjan",
            ageText = "22",
            languages = MusicLanguage.defaultSuggested,
            artists = picks,
        )
        val saved = PersonalProfileStore.state.value
        assertFalse(saved.onboardingCompleted)
        assertEquals(3, saved.draftStage)
        assertEquals("Niranjan", saved.draftName)
        assertEquals("22", saved.draftAgeText)
        assertEquals(2, saved.draftArtists.size)
    }

    @Test
    fun `completing onboarding with multiple artists marks completed and persists artists`() {
        val artists = listOf(
            SelectedArtist(id = "UC1", name = "Anirudh Ravichander", browseId = "UC1", thumbnailUrl = "https://img/1.jpg"),
            SelectedArtist(id = "UC2", name = "A.R. Rahman", browseId = "UC2", thumbnailUrl = "https://img/2.jpg"),
            SelectedArtist(id = "UC3", name = "Yuvan Shankar Raja", browseId = "UC3", thumbnailUrl = "https://img/3.jpg"),
        )
        PersonalProfileStore.completeOnboarding(
            name = "Niranjan",
            age = 22,
            languages = MusicLanguage.defaultSuggested,
            mode = RecommendationLanguageMode.SELECTED_ONLY,
            artists = artists,
        )
        val state = PersonalProfileStore.state.value
        assertTrue(state.onboardingCompleted)
        assertEquals("Niranjan", state.displayName)
        assertEquals(22, state.age)
        assertEquals(3, state.selectedArtists.size)
        assertEquals("Anirudh Ravichander", state.selectedArtists[0].name)
        assertEquals("UC2", state.selectedArtists[1].browseId)
    }

    @Test
    fun `skipping artist selection completes onboarding with empty artists`() {
        PersonalProfileStore.completeOnboarding(
            name = "Niranjan",
            age = 21,
            languages = MusicLanguage.defaultSuggested,
            mode = RecommendationLanguageMode.PREFERRED,
            artists = emptyList(),
        )
        val state = PersonalProfileStore.state.value
        assertTrue(state.onboardingCompleted)
        assertTrue(state.selectedArtists.isEmpty())
    }

    @Test
    fun `developer reset restores fresh onboarding state and increments reset epoch`() {
        val beforeEpoch = PersonalProfileStore.state.value.onboardingResetEpoch
        PersonalProfileStore.completeOnboarding(
            name = "Niranjan",
            age = 21,
            languages = MusicLanguage.defaultSuggested,
            mode = RecommendationLanguageMode.SELECTED_ONLY,
            artists = listOf(SelectedArtist(id = "UC1", name = "Anirudh Ravichander", browseId = "UC1")),
        )
        assertTrue(PersonalProfileStore.state.value.onboardingCompleted)

        PersonalProfileStore.resetOnboardingForTesting()
        val reset = PersonalProfileStore.state.value
        assertFalse(reset.onboardingCompleted)
        assertFalse(reset.hasProfile)
        assertEquals("", reset.displayName)
        assertEquals(null, reset.age)
        assertTrue(reset.selectedArtists.isEmpty())
        assertEquals(0, reset.draftStage)
        assertTrue(reset.onboardingResetEpoch > beforeEpoch)
    }
}
