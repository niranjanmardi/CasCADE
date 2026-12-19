package com.isaisambavam.app.data.personal

import android.content.Context
import android.content.SharedPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalTime
import kotlin.math.abs

data class SelectedArtist(
    val id: String,
    val name: String,
    val browseId: String? = null,
    val thumbnailUrl: String? = null,
)

data class PersonalProfileState(
    val displayName: String = "",
    val age: Int? = null,
    val hasProfile: Boolean = false,
    val onboardingCompleted: Boolean = false,
    val preferredLanguages: Set<MusicLanguage> = MusicLanguage.defaultSuggested,
    val recommendationMode: RecommendationLanguageMode = RecommendationLanguageMode.PREFERRED,
    val includeUnknownInStrictMode: Boolean = false,
    val analyticsEnabled: Boolean = true,
    val trackLanguageOverrides: Map<String, MusicLanguage> = emptyMap(),
    val selectedArtists: List<SelectedArtist> = emptyList(),
    val draftStage: Int = 0,
    val draftName: String = "",
    val draftAgeText: String = "",
    val draftLanguages: Set<MusicLanguage> = MusicLanguage.defaultSuggested,
    val draftArtists: List<SelectedArtist> = emptyList(),
    val onboardingResetEpoch: Int = 0,
) {
    val languageFilterPreferences: MusicLanguageFilterPreferences
        get() = MusicLanguageFilterPreferences(
            selectedLanguages = preferredLanguages,
            mode = recommendationMode,
            includeUnknownInStrictMode = includeUnknownInStrictMode,
            trackOverrides = trackLanguageOverrides,
        )

    val initials: String
        get() {
            val parts = displayName.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
            return when {
                parts.isEmpty() -> "CC"
                parts.size == 1 -> parts[0].take(2).uppercase()
                else -> "${parts.first().first()}${parts.last().first()}".uppercase()
            }
        }
}

/**
 * Local-only personal profile, onboarding draft, language preference, and privacy store.
 * None of these fields are transmitted to external servers or music providers.
 */
object PersonalProfileStore {

    private const val PREF_NAME = "isaisambavam_profile"
    private const val KEY_DISPLAY_NAME = "display_name"
    private const val KEY_AGE = "age"
    private const val KEY_HAS_PROFILE = "has_profile"
    private const val KEY_ONBOARDING_DONE = "cascade_onboarding_v134_done"
    private const val KEY_LANGUAGES = "preferred_languages"
    private const val KEY_REC_MODE = "recommendation_mode"
    private const val KEY_INCLUDE_UNKNOWN = "include_unknown_strict"
    private const val KEY_ANALYTICS_ENABLED = "analytics_enabled"
    private const val KEY_TRACK_LANG_OVERRIDES = "track_language_overrides"
    private const val KEY_DRAFT_STAGE = "cascade_v134_draft_stage"
    private const val KEY_DRAFT_NAME = "draft_name"
    private const val KEY_DRAFT_AGE = "draft_age"
    private const val KEY_DRAFT_LANGS = "draft_languages"
    private const val KEY_SELECTED_ARTISTS = "selected_artists"
    private const val KEY_DRAFT_ARTISTS = "draft_artists"

    private lateinit var prefs: SharedPreferences

    private val _state = MutableStateFlow(PersonalProfileState())
    val state: StateFlow<PersonalProfileState> = _state.asStateFlow()

    val analyticsEnabled: Boolean
        get() = _state.value.analyticsEnabled

    @Synchronized
    fun init(context: Context) {
        if (!this::prefs.isInitialized) {
            prefs = context.applicationContext.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
        }
        _state.value = readState()
    }

    private fun readState(): PersonalProfileState {
        if (!this::prefs.isInitialized) return PersonalProfileState()
        val displayName = prefs.getString(KEY_DISPLAY_NAME, "").orEmpty().trim()
        val rawAge = prefs.getInt(KEY_AGE, -1)
        val age = rawAge.takeIf { it in 5..120 }
        val hasProfile = prefs.getBoolean(KEY_HAS_PROFILE, displayName.isNotEmpty())
        val onboardingDone = prefs.getBoolean(KEY_ONBOARDING_DONE, false)
        val languages = decodeLanguages(prefs.getString(KEY_LANGUAGES, null), MusicLanguage.defaultSuggested)
        val mode = runCatching {
            RecommendationLanguageMode.valueOf(
                prefs.getString(KEY_REC_MODE, null) ?: RecommendationLanguageMode.PREFERRED.name,
            )
        }.getOrDefault(RecommendationLanguageMode.PREFERRED)
        val includeUnknown = prefs.getBoolean(KEY_INCLUDE_UNKNOWN, false)
        val analytics = prefs.getBoolean(KEY_ANALYTICS_ENABLED, true)
        val overrides = decodeOverrides(prefs.getString(KEY_TRACK_LANG_OVERRIDES, null))
        val draftStage = prefs.getInt(KEY_DRAFT_STAGE, 0).coerceIn(0, 3)
        val draftName = prefs.getString(KEY_DRAFT_NAME, displayName).orEmpty()
        val draftAge = prefs.getString(KEY_DRAFT_AGE, age?.toString().orEmpty()).orEmpty()
        val draftLangs = decodeLanguages(prefs.getString(KEY_DRAFT_LANGS, null), languages)
        val selectedArtists = decodeArtists(prefs.getString(KEY_SELECTED_ARTISTS, null))
        val draftArtists = decodeArtists(prefs.getString(KEY_DRAFT_ARTISTS, null))
            .ifEmpty { selectedArtists }

        return PersonalProfileState(
            displayName = displayName,
            age = age,
            hasProfile = hasProfile,
            onboardingCompleted = onboardingDone,
            preferredLanguages = languages,
            recommendationMode = mode,
            includeUnknownInStrictMode = includeUnknown,
            analyticsEnabled = analytics,
            trackLanguageOverrides = overrides,
            selectedArtists = selectedArtists,
            draftStage = draftStage,
            draftName = draftName,
            draftAgeText = draftAge,
            draftLanguages = draftLangs,
            draftArtists = draftArtists,
        )
    }

    private fun persistAndEmit(commitSync: Boolean = true, transform: (PersonalProfileState) -> PersonalProfileState) {
        val next = transform(_state.value)
        _state.value = next
        if (!this::prefs.isInitialized) return
        val editor = prefs.edit()
            .putString(KEY_DISPLAY_NAME, next.displayName)
            .putInt(KEY_AGE, next.age ?: -1)
            .putBoolean(KEY_HAS_PROFILE, next.hasProfile)
            .putBoolean(KEY_ONBOARDING_DONE, next.onboardingCompleted)
            .putString(KEY_LANGUAGES, encodeLanguages(next.preferredLanguages))
            .putString(KEY_REC_MODE, next.recommendationMode.name)
            .putBoolean(KEY_INCLUDE_UNKNOWN, next.includeUnknownInStrictMode)
            .putBoolean(KEY_ANALYTICS_ENABLED, next.analyticsEnabled)
            .putString(KEY_TRACK_LANG_OVERRIDES, encodeOverrides(next.trackLanguageOverrides))
            .putInt(KEY_DRAFT_STAGE, next.draftStage)
            .putString(KEY_DRAFT_NAME, next.draftName)
            .putString(KEY_DRAFT_AGE, next.draftAgeText)
            .putString(KEY_DRAFT_LANGS, encodeLanguages(next.draftLanguages))
            .putString(KEY_SELECTED_ARTISTS, encodeArtists(next.selectedArtists))
            .putString(KEY_DRAFT_ARTISTS, encodeArtists(next.draftArtists))
        if (commitSync) editor.commit() else editor.apply()
    }

    fun saveOnboardingDraft(
        stage: Int,
        name: String,
        ageText: String,
        languages: Set<MusicLanguage>,
        artists: List<SelectedArtist> = _state.value.draftArtists,
    ) {
        persistAndEmit(commitSync = true) { current ->
            current.copy(
                draftStage = stage.coerceIn(0, 3),
                draftName = name.take(40),
                draftAgeText = ageText.filter(Char::isDigit).take(3),
                draftLanguages = languages,
                draftArtists = artists,
            )
        }
    }

    fun completeOnboarding(
        name: String,
        age: Int?,
        languages: Set<MusicLanguage>,
        mode: RecommendationLanguageMode,
        artists: List<SelectedArtist> = _state.value.selectedArtists,
    ) {
        val cleanName = name.trim().take(40)
        val cleanAge = age?.takeIf { it in 5..120 }
        persistAndEmit(commitSync = true) { current ->
            current.copy(
                displayName = cleanName,
                age = cleanAge,
                hasProfile = cleanName.isNotEmpty(),
                onboardingCompleted = true,
                preferredLanguages = languages,
                recommendationMode = mode,
                selectedArtists = artists,
                draftStage = 0,
                draftName = "",
                draftAgeText = "",
                draftLanguages = languages,
                draftArtists = artists,
            )
        }
    }

    fun setSelectedArtists(artists: List<SelectedArtist>) {
        persistAndEmit(commitSync = true) { current ->
            current.copy(
                selectedArtists = artists,
                draftArtists = artists,
            )
        }
    }

    fun updateResolvedArtists(resolvedByName: Map<String, SelectedArtist>) {
        if (resolvedByName.isEmpty()) return
        persistAndEmit(commitSync = false) { current ->
            var changed = false
            val updated = current.selectedArtists.map { existing ->
                val match = resolvedByName[existing.name.trim().lowercase()]
                if (match != null && (existing.browseId.isNullOrBlank() && !match.browseId.isNullOrBlank())) {
                    changed = true
                    existing.copy(
                        id = match.id,
                        browseId = match.browseId,
                        thumbnailUrl = existing.thumbnailUrl ?: match.thumbnailUrl,
                    )
                } else {
                    existing
                }
            }
            if (!changed) current else current.copy(selectedArtists = updated, draftArtists = updated)
        }
    }

    fun skipOnboarding() {
        persistAndEmit(commitSync = true) { current ->
            current.copy(
                onboardingCompleted = true,
                draftStage = 0,
            )
        }
    }

    fun updateProfile(displayName: String, age: Int?) {
        val cleanName = displayName.trim().take(40)
        val cleanAge = age?.takeIf { it in 5..120 }
        persistAndEmit(commitSync = true) { current ->
            current.copy(
                displayName = cleanName,
                age = cleanAge,
                hasProfile = cleanName.isNotEmpty(),
                onboardingCompleted = true,
            )
        }
    }

    fun removeAge() {
        persistAndEmit(commitSync = true) { it.copy(age = null, draftAgeText = "") }
    }

    fun setLanguagePreferences(
        languages: Set<MusicLanguage>,
        mode: RecommendationLanguageMode = _state.value.recommendationMode,
        includeUnknownInStrictMode: Boolean = _state.value.includeUnknownInStrictMode,
    ) {
        persistAndEmit(commitSync = true) { current ->
            current.copy(
                preferredLanguages = languages,
                recommendationMode = mode,
                includeUnknownInStrictMode = includeUnknownInStrictMode,
                draftLanguages = languages,
            )
        }
    }

    fun setRecommendationMode(mode: RecommendationLanguageMode) {
        persistAndEmit(commitSync = true) { it.copy(recommendationMode = mode) }
    }

    fun setIncludeUnknownInStrictMode(include: Boolean) {
        persistAndEmit(commitSync = true) { it.copy(includeUnknownInStrictMode = include) }
    }

    fun setAnalyticsEnabled(enabled: Boolean) {
        persistAndEmit(commitSync = true) { it.copy(analyticsEnabled = enabled) }
    }

    fun setTrackLanguageOverride(videoId: String, language: MusicLanguage?) {
        if (videoId.isBlank()) return
        persistAndEmit(commitSync = true) { current ->
            val updated = current.trackLanguageOverrides.toMutableMap()
            if (language == null) updated.remove(videoId) else updated[videoId] = language
            current.copy(trackLanguageOverrides = updated)
        }
    }

    /**
     * Deletes ONLY personal profile identity fields (name, optional age, draft progress),
     * while preserving playlists, favourites, downloads, and app appearance settings.
     */
    fun deleteProfile() {
        persistAndEmit(commitSync = true) { current ->
            current.copy(
                displayName = "",
                age = null,
                hasProfile = false,
                onboardingCompleted = true,
                draftStage = 0,
                draftName = "",
                draftAgeText = "",
            )
        }
    }

    fun requestOnboardingRelaunch() {
        persistAndEmit(commitSync = true) { current ->
            current.copy(
                onboardingCompleted = false,
                draftStage = 0,
                draftName = current.displayName,
                draftAgeText = current.age?.toString().orEmpty(),
                draftLanguages = current.preferredLanguages,
                draftArtists = current.selectedArtists,
                onboardingResetEpoch = current.onboardingResetEpoch + 1,
            )
        }
    }

    /**
     * Developer-only reset so the full fresh-install onboarding experience
     * (Welcome -> Name -> Age -> Artist Selection) can be re-tested without uninstalling.
     * Playlists, favourites, downloads, and listening history are preserved.
     */
    fun resetOnboardingForTesting() {
        persistAndEmit(commitSync = true) { current ->
            current.copy(
                displayName = "",
                age = null,
                hasProfile = false,
                onboardingCompleted = false,
                selectedArtists = emptyList(),
                draftStage = 0,
                draftName = "",
                draftAgeText = "",
                draftLanguages = current.preferredLanguages,
                draftArtists = emptyList(),
                onboardingResetEpoch = current.onboardingResetEpoch + 1,
            )
        }
    }

    /**
     * When upgrading from v1.1.1 / v1.2.x where legacy onboarding was already dismissed
     * and the new [KEY_ONBOARDING_DONE] key does not exist yet, mark onboarding completed
     * so upgraders keep direct entry and can explicitly launch profile setup later.
     */
    fun syncLegacyOnboardingState(legacyComplete: Boolean) {
        // Intentional no-op: upgraders from older versions must still experience the
        // new v1.3+ cinematic onboarding once if KEY_ONBOARDING_DONE is not set.
    }

    /**
     * Returns a lightweight dynamic greeting for the Home screen without ever
     * hardcoding any fallback developer/personal name.
     */
    fun greetingForHome(
        state: PersonalProfileState,
        hourOfDay: Int = LocalTime.now().hour,
        seed: Int = 0,
    ): Pair<String, String> {
        val name = state.displayName.trim()
        val timeGreeting = when (hourOfDay) {
            in 5..11 -> "Good morning"
            in 12..16 -> "Good afternoon"
            in 17..21 -> "Good evening"
            else -> "Late night vibes"
        }
        val primary = if (name.isNotEmpty()) "$timeGreeting, $name" else timeGreeting
        val taglines = if (name.isNotEmpty()) {
            listOf(
                "Ready for your next vibe, $name?",
                "Your music, your mood.",
                "Konjam music, konjam magic.",
                "Time for some good vibes.",
                "Innaiku enna paatu?",
            )
        } else {
            listOf(
                "Ready for your next vibe?",
                "Your music, your mood.",
                "Konjam music, konjam magic.",
                "Time for some good vibes.",
                "Innaiku enna paatu?",
            )
        }
        val secondary = taglines[abs(seed) % taglines.size]
        return primary to secondary
    }

    private fun encodeLanguages(langs: Set<MusicLanguage>): String =
        langs.joinToString(",") { it.code }

    private fun decodeLanguages(raw: String?, fallback: Set<MusicLanguage>): Set<MusicLanguage> {
        if (raw == null) return fallback
        if (raw.isBlank()) return emptySet()
        return raw.split(',').mapNotNull(MusicLanguage::fromCode).toSet()
    }

    private fun encodeArtists(artists: List<SelectedArtist>): String {
        if (artists.isEmpty()) return ""
        val arr = JSONArray()
        artists.forEach { a ->
            arr.put(
                JSONObject().apply {
                    put("id", a.id)
                    put("name", a.name)
                    if (!a.browseId.isNullOrBlank()) put("browseId", a.browseId)
                    if (!a.thumbnailUrl.isNullOrBlank()) put("thumbnailUrl", a.thumbnailUrl)
                },
            )
        }
        return arr.toString()
    }

    private fun decodeArtists(raw: String?): List<SelectedArtist> {
        if (raw.isNullOrBlank()) return emptyList()
        return runCatching {
            val arr = JSONArray(raw)
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val id = obj.optString("id").trim()
                    val name = obj.optString("name").trim()
                    if (id.isEmpty() || name.isEmpty()) continue
                    add(
                        SelectedArtist(
                            id = id,
                            name = name,
                            browseId = obj.optString("browseId").takeIf { it.isNotBlank() },
                            thumbnailUrl = obj.optString("thumbnailUrl").takeIf { it.isNotBlank() },
                        ),
                    )
                }
            }
        }.getOrDefault(emptyList())
    }

    private fun encodeOverrides(map: Map<String, MusicLanguage>): String {
        if (map.isEmpty()) return ""
        val obj = JSONObject()
        map.forEach { (id, lang) -> obj.put(id, lang.code) }
        return obj.toString()
    }

    private fun decodeOverrides(raw: String?): Map<String, MusicLanguage> {
        if (raw.isNullOrBlank()) return emptyMap()
        return runCatching {
            val obj = JSONObject(raw)
            buildMap {
                val keys = obj.keys()
                while (keys.hasNext()) {
                    val k = keys.next()
                    MusicLanguage.fromCode(obj.optString(k))?.let { put(k, it) }
                }
            }
        }.getOrDefault(emptyMap())
    }
}
