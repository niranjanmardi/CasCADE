package com.isaisambavam.app.data.personal

/**
 * Lightweight offline confidence-based music language classifier.
 *
 * Uses manual overrides, explicit metadata tags, Unicode script ranges, and curated
 * regional artist/title signals without treating arbitrary Latin-script titles as English.
 */
object MusicLanguageClassifier {

    const val CLASSIFIER_VERSION = 2

    fun classify(
        title: String,
        artist: String = "",
        album: String? = null,
        subtitle: String? = null,
        explicitLanguageTag: String? = null,
        videoId: String? = null,
        overrides: Map<String, MusicLanguage> = emptyMap(),
        artistOverrides: Map<String, MusicLanguage> = emptyMap(),
    ): LanguageClassification {
        if (!videoId.isNullOrBlank()) {
            overrides[videoId]?.let {
                return LanguageClassification(it, ClassificationConfidence.HIGH, fromUserOverride = true)
            }
        }
        val normalizedArtist = artist.trim().lowercase()
        if (normalizedArtist.isNotEmpty()) {
            artistOverrides[normalizedArtist]?.let {
                return LanguageClassification(it, ClassificationConfidence.HIGH, fromUserOverride = true)
            }
        }

        parseExplicitLanguage(explicitLanguageTag)?.let {
            return LanguageClassification(it, ClassificationConfidence.HIGH)
        }

        val combined = buildString {
            append(title)
            if (artist.isNotBlank()) { append(' '); append(artist) }
            if (!album.isNullOrBlank()) { append(' '); append(album) }
            if (!subtitle.isNullOrBlank()) { append(' '); append(subtitle) }
        }

        detectUnicodeScript(combined)?.let { scriptLang ->
            return LanguageClassification(scriptLang, ClassificationConfidence.HIGH)
        }

        val lower = combined.lowercase()
        val lowerTitle = title.lowercase()
        val lowerArtist = normalizedArtist

        // Explicit language keywords in soundtrack / playlist / song titles
        explicitKeywordMatch(lower)?.let {
            return LanguageClassification(it, ClassificationConfidence.HIGH)
        }

        // Strong transliterated regional lexical cues in the song title win over
        // multilingual playback singer credits (e.g. Shreya Ghoshal singing Tamil).
        for ((lang, tokens) in TRANSLITERATED_TITLE_TOKENS) {
            if (tokens.any { token -> hasWordOrPhrase(lowerTitle, token) }) {
                return LanguageClassification(lang, ClassificationConfidence.MEDIUM)
            }
        }

        // Artist catalogue matching
        for ((lang, artists) in CURATED_ARTISTS) {
            if (artists.any { lowerArtist.contains(it) || lower.contains(it) }) {
                return LanguageClassification(lang, ClassificationConfidence.HIGH)
            }
        }

        // Regional transliterated lexical cues in album / subtitle context
        for ((lang, tokens) in TRANSLITERATED_TITLE_TOKENS) {
            if (tokens.any { token -> hasWordOrPhrase(lower, token) }) {
                return LanguageClassification(lang, ClassificationConfidence.MEDIUM)
            }
        }

        // Unambiguous non-South-Asian international artist or explicit English indicators only.
        // Do NOT classify arbitrary Latin-script tracks as English because regional songs
        // frequently carry transliterated or English titles.
        if (ENGLISH_STRONG_ARTISTS.any { lowerArtist.contains(it) }) {
            return LanguageClassification(MusicLanguage.ENGLISH, ClassificationConfidence.HIGH)
        }

        // Pure Latin text with strong multi-word English function/phrasing cues and no Indian catalogue hint
        if (isStronglyEnglishPhrasing(lowerTitle, lowerArtist)) {
            return LanguageClassification(MusicLanguage.ENGLISH, ClassificationConfidence.MEDIUM)
        }

        return LanguageClassification(language = null, confidence = ClassificationConfidence.UNKNOWN)
    }

    private fun parseExplicitLanguage(tag: String?): MusicLanguage? {
        if (tag.isNullOrBlank()) return null
        val t = tag.trim().lowercase()
        return when {
            t == "ta" || t.startsWith("ta-") || t.contains("tamil") -> MusicLanguage.TAMIL
            t == "en" || t.startsWith("en-") || t.contains("english") -> MusicLanguage.ENGLISH
            t == "hi" || t.startsWith("hi-") || t.contains("hindi") -> MusicLanguage.HINDI
            t == "ml" || t.startsWith("ml-") || t.contains("malayalam") -> MusicLanguage.MALAYALAM
            t == "te" || t.startsWith("te-") || t.contains("telugu") -> MusicLanguage.TELUGU
            t == "kn" || t.startsWith("kn-") || t.contains("kannada") -> MusicLanguage.KANNADA
            t == "pa" || t.startsWith("pa-") || t.contains("punjabi") -> MusicLanguage.PUNJABI
            t == "bn" || t.startsWith("bn-") || t.contains("bengali") || t.contains("bangla") -> MusicLanguage.BENGALI
            t == "mr" || t.startsWith("mr-") || t.contains("marathi") -> MusicLanguage.MARATHI
            else -> null
        }
    }

    internal fun detectUnicodeScript(text: String): MusicLanguage? {
        var devanagariCount = 0
        for (ch in text) {
            when (ch.code) {
                in 0x0B80..0x0BFF -> return MusicLanguage.TAMIL
                in 0x0D00..0x0D7F -> return MusicLanguage.MALAYALAM
                in 0x0C00..0x0C7F -> return MusicLanguage.TELUGU
                in 0x0C80..0x0CFF -> return MusicLanguage.KANNADA
                in 0x0A00..0x0A7F -> return MusicLanguage.PUNJABI
                in 0x0980..0x09FF -> return MusicLanguage.BENGALI
                in 0x0900..0x097F -> devanagariCount++
            }
        }
        if (devanagariCount > 0) {
            return if (text.contains("मराठी") || text.contains("ळ")) {
                MusicLanguage.MARATHI
            } else {
                MusicLanguage.HINDI
            }
        }
        return null
    }

    private fun explicitKeywordMatch(lower: String): MusicLanguage? {
        for ((lang, keywords) in EXPLICIT_LANGUAGE_MARKERS) {
            if (keywords.any { hasWordOrPhrase(lower, it) }) return lang
        }
        return null
    }

    private fun isStronglyEnglishPhrasing(lowerTitle: String, lowerArtist: String): Boolean {
        if (lowerTitle.isBlank()) return false
        val words = lowerTitle.split(Regex("[^a-z']+")).filter { it.isNotEmpty() }
        if (words.size < 3) return false
        val englishStopWords = setOf(
            "the", "you", "your", "with", "that", "this", "from", "have",
            "will", "what", "when", "where", "never", "gonna", "always",
            "without", "about", "because", "between", "through",
        )
        val stopHits = words.count { it in englishStopWords }
        if (stopHits < 2) return false
        // Guard against "From \"Vikram\"" or similar Indian soundtrack phrasing
        if (lowerTitle.contains("(from \"") && lowerArtist.isBlank()) return false
        return true
    }

    private fun hasWordOrPhrase(haystack: String, needle: String): Boolean {
        val idx = haystack.indexOf(needle)
        if (idx < 0) return false
        val beforeOk = idx == 0 || !haystack[idx - 1].isLetterOrDigit()
        val endIdx = idx + needle.length
        val afterOk = endIdx == haystack.length || !haystack[endIdx].isLetterOrDigit()
        return beforeOk && afterOk
    }

    private val EXPLICIT_LANGUAGE_MARKERS: Map<MusicLanguage, List<String>> = mapOf(
        MusicLanguage.TAMIL to listOf("tamil", "kollywood", "tamizh", "isai", "ilayaraja hits", "chennai"),
        MusicLanguage.MALAYALAM to listOf("malayalam", "mollywood"),
        MusicLanguage.TELUGU to listOf("telugu", "tollywood"),
        MusicLanguage.KANNADA to listOf("kannada", "sandalwood"),
        MusicLanguage.HINDI to listOf("hindi", "bollywood", "desi hip hop", "filmi", "bhajan", "ghazal", "indipop"),
        MusicLanguage.PUNJABI to listOf("punjabi", "bhangra"),
        MusicLanguage.BENGALI to listOf("bengali", "bangla", "rabindra sangeet", "tollygunge"),
        MusicLanguage.MARATHI to listOf("marathi", "lavani", "marathi hits"),
        MusicLanguage.OTHER to listOf(
            "bhojpuri", "haryanvi", "rajasthani", "gujarati", "odia", "oriya",
            "assamese", "marwadi", "k-pop", "kpop", "j-pop", "jpop", "reggaeton",
            "latin pop", "mandopop", "cantopop", "arabic pop", "turkish pop",
        ),
    )

    private val CURATED_ARTISTS: Map<MusicLanguage, List<String>> = mapOf(
        MusicLanguage.TAMIL to listOf(
            "anirudh ravichander", "a.r. rahman", "a. r. rahman", "ilaiyaraaja", "ilayaraja",
            "yuvan shankar raja", "harris jayaraj", "g.v. prakash", "g. v. prakash",
            "santhosh narayanan", "d. imman", "hiphop tamizha", "sean roldan", "govind vasantha",
            "sam c.s.", "dharan kumar", "vijay antony", "pradeep kumar",
            "dhanush", "sai abhyankkar", "asak", "paal dabba",
            "deva", "vidyasagar", "bharadwaj", "sirpy",
        ),
        MusicLanguage.MALAYALAM to listOf(
            "vineeth sreenivasan", "sithara krishnakumar",
            "shaan rahman", "sushin shyam", "rex vijayan", "gopi sundar", "deepak dev",
            "jassie gift", "m. jayachandran", "alphons joseph", "dabzee", "job kurian",
            "hesham abdul wahab", "m.g. sreekumar", "m. g. sreekumar", "thaikkudam bridge",
        ),
        MusicLanguage.TELUGU to listOf(
            "devi sri prasad", "s. thaman", "thaman s", "m.m. keeravani", "m. m. keeravani",
            "manisharma", "anup rubens", "mickey j meyer", "r.p. patnaik",
            "ram miriyala", "mangli", "sunitha", "geetha madhuri", "bheems ceciroleo",
        ),
        MusicLanguage.KANNADA to listOf(
            "hamsalekha", "arjun janya", "v. harikrishna", "mano murthy", "raghu dixit",
            "charan raj", "b. ajaneesh loknath", "ajaneesh loknath", "vijay prakash",
            "sanjith hegde", "chandan shetty", "vasuki vaibhav", "rajesh krishnan",
        ),
        MusicLanguage.HINDI to listOf(
            "pritam", "amit trivedi", "vishal-shekhar", "vishal dadlani",
            "shekhar ravjiani", "sunidhi chauhan", "sonu nigam",
            "atif aslam", "sachin-jigar", "mithoon", "tanishk bagchi", "sachet-parampara",
            "armaan malik", "jubin nautiyal", "b praak", "mohit chauhan", "badshah",
            "yo yo honey singh", "kishore kumar", "lata mangeshkar", "asha bhosle", "mohammed rafi",
            "udit narayan", "alka yagnik", "kumar sanu", "anuv jain", "prateek kuhad",
        ),
        MusicLanguage.PUNJABI to listOf(
            "diljit dosanjh", "ap dhillon", "sidhu moose wala", "karan aujla", "shubh",
            "guru randhawa", "ammy virk", "gippy grewal", "harrdy sandhu", "jasleen royal",
            "jassi gill", "babbu maan", "gurdas maan", "nimrat khaira", "garry sandhu",
        ),
        MusicLanguage.BENGALI to listOf(
            "anupam roy", "rupam islam", "fossils", "nachiketa", "anjan dutt", "kabir suman",
            "lagnajita chakraborty", "iman chakraborty", "indraadip dasgupta", "jeit ganguly",
        ),
        MusicLanguage.MARATHI to listOf(
            "ajay-atul", "ajay gogavale", "atul gogavale", "avadhoot gupte", "vaishali samant",
            "bela shende", "adarsh shinde", "salil kulkarni", "sandeep khare",
        ),
    )

    private val TRANSLITERATED_TITLE_TOKENS: Map<MusicLanguage, List<String>> = mapOf(
        MusicLanguage.TAMIL to listOf(
            "kaadhal", "kadhal", "kadhale", "anbe", "ennai", "innaiku", "oru", "paattu", "paatu", "mazhai",
            "nenjukkul", "uyire", "unakkaga", "unakkenna", "venum", "sollu", "unna", "poove", "poongatrile",
            "kanmani", "vaathi", "hukum", "manasilayo", "venmegam", "munbe vaa", "kannamma", "azhagiya",
            "thalapathy", "thalaivaa", "adiye", "nanbiye", "machan", "sutrum vizhi",
            "mayakkam", "thendral", "snehithane", "kalasala", "appadi podu", "nakka mukka",
        ),
        MusicLanguage.HINDI to listOf(
            "ishq", "mohabbat", "pyar", "pyaar", "zindagi", "dilbar", "tum hi ho", "kesariya",
            "channa mereya", "khuda", "tera", "teri", "mere", "humdard", "saathiya",
            "aashiqui", "khamoshiyan", "gerua", "janam", "sajna", "dhadkan", "dil",
        ),
        MusicLanguage.MALAYALAM to listOf(
            "mazha", "pranayam", "hridayam", "malare", "jimmiki kammal", "entammede",
            "minnaminunge", "parayuvan", "kudukku", "darshana", "pavizha",
        ),
        MusicLanguage.TELUGU to listOf(
            "prema", "prematho", "ramuloo", "buttabomma", "intha", "oo antava", "srivalli",
            "samajavaragamana", "inka", "naatu naatu", "inka em",
        ),
        MusicLanguage.KANNADA to listOf(
            "ninna", "nanna", "preethiya", "munjane", "belageddu", "tagaru", "neene", "chinnamma",
        ),
        MusicLanguage.PUNJABI to listOf(
            "jatt", "gabru", "patiala", "patola", "laung", "taare", "brown munde", "excuses",
        ),
        MusicLanguage.MARATHI to listOf(
            "zingaat", "apsara aali", "kombdi palali", "sairat", "majha", "tujhya",
        ),
    )

    private val ENGLISH_STRONG_ARTISTS = listOf(
        "taylor swift", "the weeknd", "drake", "billie eilish", "ed sheeran", "ariana grande",
        "dua lipa", "bruno mars", "coldplay", "imagine dragons", "eminem", "kendrick lamar",
        "justin bieber", "post malone", "shawn mendes", "olivia rodrigo", "sabrina carpenter",
        "charlie puth", "adel", "adele", "rihanna", "beyonce", "sza", "harry styles",
        "linkin park", "queen", "beatles", "michael jackson", "maroon 5", "one direction",
    )
}
