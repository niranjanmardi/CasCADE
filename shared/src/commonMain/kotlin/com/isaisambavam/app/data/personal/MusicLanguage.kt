package com.isaisambavam.app.data.personal

/**
 * Supported regional and global music languages for ISAI Sambavam personalization.
 */
enum class MusicLanguage(
    val code: String,
    val englishName: String,
    val nativeLabel: String,
) {
    TAMIL("ta", "Tamil", "தமிழ்"),
    ENGLISH("en", "English", "English"),
    HINDI("hi", "Hindi", "हिन्दी"),
    MALAYALAM("ml", "Malayalam", "മലയാളം"),
    TELUGU("te", "Telugu", "తెలుగు"),
    KANNADA("kn", "Kannada", "ಕನ್ನಡ"),
    PUNJABI("pa", "Punjabi", "ਪੰਜਾਬੀ"),
    BENGALI("bn", "Bengali", "বাংলা"),
    MARATHI("mr", "Marathi", "मराठी"),
    OTHER("other", "Other languages", "Other"),
    ;

    val displayPair: String
        get() = if (this == ENGLISH || this == OTHER) englishName else "$englishName — $nativeLabel"

    companion object {
        val defaultSuggested: Set<MusicLanguage> = setOf(TAMIL)

        fun fromCode(code: String?): MusicLanguage? {
            if (code.isNullOrBlank()) return null
            val normalized = code.trim().lowercase()
            return entries.firstOrNull {
                it.code == normalized ||
                    it.name.equals(normalized, ignoreCase = true) ||
                    it.englishName.equals(normalized, ignoreCase = true)
            }
        }
    }
}

enum class RecommendationLanguageMode {
    ALL,
    PREFERRED,
    SELECTED_ONLY,
}

enum class ClassificationConfidence {
    HIGH,
    MEDIUM,
    LOW,
    UNKNOWN,
}

data class LanguageClassification(
    val language: MusicLanguage?,
    val confidence: ClassificationConfidence,
    val fromUserOverride: Boolean = false,
) {
    val isUnknown: Boolean get() = language == null || confidence == ClassificationConfidence.UNKNOWN
}

data class MusicLanguageFilterPreferences(
    val selectedLanguages: Set<MusicLanguage> = MusicLanguage.defaultSuggested,
    val mode: RecommendationLanguageMode = RecommendationLanguageMode.ALL,
    val includeUnknownInStrictMode: Boolean = false,
    val trackOverrides: Map<String, MusicLanguage> = emptyMap(),
    val artistOverrides: Map<String, MusicLanguage> = emptyMap(),
) {
    fun cacheSignature(): String {
        val langs = selectedLanguages.map { it.code }.sorted().joinToString(",")
        return "v=${MusicLanguageClassifier.CLASSIFIER_VERSION};mode=${mode.name};langs=$langs;unk=$includeUnknownInStrictMode"
    }
}
