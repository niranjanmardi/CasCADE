package com.isaisambavam.app.notifications

import kotlin.random.Random

enum class MusicMomentsLanguage(val label: String) {
    ENGLISH("English"),
    TANGLISH("Tanglish"),
    MIXED("Mixed"),
}

data class MusicMomentMessage(
    val id: String,
    val text: String,
)

/**
 * Centralized library of original English and Tanglish music notification prompts.
 */
object MusicMessageProvider {

    val englishMessages: List<MusicMomentMessage> = listOf(
        MusicMomentMessage("en_01", "Your next favourite song is waiting to be discovered."),
        MusicMomentMessage("en_02", "Every moment deserves a soundtrack."),
        MusicMomentMessage("en_03", "A little music can change the mood."),
        MusicMomentMessage("en_04", "Good music. Good moments."),
        MusicMomentMessage("en_05", "Find a song that matches your day."),
        MusicMomentMessage("en_06", "Your playlist, your world."),
        MusicMomentMessage("en_07", "Give your day a musical touch."),
        MusicMomentMessage("en_08", "Discover something different today."),
        MusicMomentMessage("en_09", "Some moments sound better with music."),
        MusicMomentMessage("en_10", "Make room for a little melody."),
        MusicMomentMessage("en_11", "A fresh day, a fresh soundtrack."),
        MusicMomentMessage("en_12", "Rediscover an old favourite."),
    )

    val tanglishMessages: List<MusicMomentMessage> = listOf(
        MusicMomentMessage("ta_01", "Oru nalla paatu, oru nalla mood!"),
        MusicMomentMessage("ta_02", "Innaiku enna paatu kekkalam?"),
        MusicMomentMessage("ta_03", "Un mood-ku oru melody."),
        MusicMomentMessage("ta_04", "Konjam music, konjam relaxation."),
        MusicMomentMessage("ta_05", "Paatu kekka oru nalla neram."),
        MusicMomentMessage("ta_06", "Innaiku playlist-la enna special?"),
        MusicMomentMessage("ta_07", "Nalla music, nalla memories."),
        MusicMomentMessage("ta_08", "Oru melody-oda indha naala enjoy pannunga."),
        MusicMomentMessage("ta_09", "Un favourite paatu enna?"),
        MusicMomentMessage("ta_10", "Ovvoru naalukkum oru soundtrack."),
    )

    fun messagesFor(language: MusicMomentsLanguage): List<MusicMomentMessage> = when (language) {
        MusicMomentsLanguage.ENGLISH -> englishMessages
        MusicMomentsLanguage.TANGLISH -> tanglishMessages
        MusicMomentsLanguage.MIXED -> englishMessages + tanglishMessages
    }

    /**
     * Picks a message from [language], avoiding [lastMessageId] so the same message
     * is not shown twice in a row.
     */
    fun selectNextMessage(
        language: MusicMomentsLanguage,
        lastMessageId: String? = null,
        random: Random = Random.Default,
    ): MusicMomentMessage {
        val pool = messagesFor(language)
        val candidates = if (lastMessageId != null && pool.size > 1) {
            pool.filterNot { it.id == lastMessageId }
        } else {
            pool
        }
        return candidates[random.nextInt(candidates.size)]
    }
}
