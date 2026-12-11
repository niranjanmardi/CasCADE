package com.isaisambavam.app.data.personal

/**
 * Filters and ranks tracks, shelf items, and collections according to the listener's
 * [MusicLanguageFilterPreferences].
 */
object LanguageRecommendationFilter {

    fun classifyTitleAndSubtitle(
        title: String,
        subtitle: String = "",
        videoId: String? = null,
        prefs: MusicLanguageFilterPreferences,
    ): LanguageClassification = MusicLanguageClassifier.classify(
        title = title,
        artist = subtitle,
        subtitle = subtitle,
        videoId = videoId,
        overrides = prefs.trackOverrides,
        artistOverrides = prefs.artistOverrides,
    )

    fun <T> filterAndRank(
        items: List<T>,
        prefs: MusicLanguageFilterPreferences,
        classifier: (T) -> LanguageClassification,
    ): List<T> {
        if (items.isEmpty()) return items
        if (prefs.mode == RecommendationLanguageMode.ALL || prefs.selectedLanguages.isEmpty()) {
            return items
        }
        val selected = prefs.selectedLanguages
        if (MusicLanguage.OTHER in selected && prefs.mode == RecommendationLanguageMode.SELECTED_ONLY) {
            // "Other languages" allows regional/global items outside the named presets,
            // while still excluding named languages that were NOT selected.
            val unselectedNamed = (MusicLanguage.entries.toSet() - selected - MusicLanguage.OTHER)
            return items.filter { item ->
                val result = classifier(item)
                when {
                    result.language == null -> prefs.includeUnknownInStrictMode
                    result.language in selected -> true
                    result.language in unselectedNamed -> false
                    else -> true
                }
            }
        }

        return when (prefs.mode) {
            RecommendationLanguageMode.ALL -> items
            RecommendationLanguageMode.PREFERRED -> {
                val indexed = items.withIndex()
                val preferredMatches = ArrayList<IndexedValue<T>>()
                val unknowns = ArrayList<IndexedValue<T>>()
                val others = ArrayList<IndexedValue<T>>()
                for (entry in indexed) {
                    val c = classifier(entry.value)
                    when {
                        c.language != null && c.language in selected -> preferredMatches.add(entry)
                        c.isUnknown -> unknowns.add(entry)
                        else -> others.add(entry)
                    }
                }
                // Surface selected languages at top while keeping unknown and occasional
                // other-language discoveries smoothly blended below.
                buildList(items.size) {
                    preferredMatches.forEach { add(it.value) }
                    val maxOccasionalOthers = maxOf(1, preferredMatches.size / 3).coerceAtMost(others.size)
                    unknowns.forEach { add(it.value) }
                    others.take(maxOccasionalOthers).forEach { add(it.value) }
                    if (preferredMatches.isEmpty()) {
                        others.drop(maxOccasionalOthers).forEach { add(it.value) }
                    }
                }
            }
            RecommendationLanguageMode.SELECTED_ONLY -> {
                items.filter { item ->
                    val c = classifier(item)
                    when {
                        c.isUnknown -> prefs.includeUnknownInStrictMode
                        c.language in selected && c.confidence != ClassificationConfidence.LOW -> true
                        else -> false
                    }
                }
            }
        }
    }
}
