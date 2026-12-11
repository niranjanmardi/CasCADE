package com.isaisambavam.app.data.lyrics

import java.util.Locale

fun translationLanguageName(code: String, inLocale: Locale): String =
    translationLanguageName(code, inLocale.toLanguageTag())
