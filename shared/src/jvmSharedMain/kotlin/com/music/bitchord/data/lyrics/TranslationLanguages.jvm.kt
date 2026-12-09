package com.music.bitchord.data.lyrics

import java.util.Locale

fun translationLanguageName(code: String, inLocale: Locale): String =
    translationLanguageName(code, inLocale.toLanguageTag())
