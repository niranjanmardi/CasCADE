package com.isaisambavam.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.isaisambavam.app.data.personal.MusicLanguage
import com.isaisambavam.app.data.personal.PersonalProfileStore
import com.isaisambavam.app.data.personal.RecommendationLanguageMode
import com.isaisambavam.app.ui.icons.SfIcons

private val LangOrange = Color(0xFFFF8A00)
private val LangRed = Color(0xFFE52325)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MusicLanguagesScreen(
    contentPadding: PaddingValues = PaddingValues(),
    modifier: Modifier = Modifier,
) {
    val profile by PersonalProfileStore.state.collectAsStateWithLifecycle()

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(
            start = 20.dp,
            end = 20.dp,
            top = contentPadding.calculateTopPadding() + 10.dp,
            bottom = contentPadding.calculateBottomPadding() + 20.dp,
        ),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            Text(
                text = "Changes apply immediately to Home, Quick Picks & Autoplay",
                fontSize = 13.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }

        // Recommendation Mode Selector
        item {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("RECOMMENDATION MODE", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = LangOrange)
                    ModeOptionCard(
                        title = "Preferred Languages",
                        subtitle = "Prioritize your selected languages while allowing occasional global picks.",
                        selected = profile.recommendationMode == RecommendationLanguageMode.PREFERRED,
                        onClick = { PersonalProfileStore.setRecommendationMode(RecommendationLanguageMode.PREFERRED) },
                    )
                    ModeOptionCard(
                        title = "Selected Languages Only",
                        subtitle = "Show only confident matches from your selected languages.",
                        selected = profile.recommendationMode == RecommendationLanguageMode.SELECTED_ONLY,
                        onClick = { PersonalProfileStore.setRecommendationMode(RecommendationLanguageMode.SELECTED_ONLY) },
                    )
                    ModeOptionCard(
                        title = "All Languages",
                        subtitle = "Preserve original recommendation behaviour across every language.",
                        selected = profile.recommendationMode == RecommendationLanguageMode.ALL,
                        onClick = { PersonalProfileStore.setRecommendationMode(RecommendationLanguageMode.ALL) },
                    )

                    if (profile.recommendationMode == RecommendationLanguageMode.SELECTED_ONLY) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(top = 4.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text("Include Unknown-Language Tracks", fontWeight = FontWeight.W600, fontSize = 14.sp)
                                Text(
                                    text = "Transliterated titles without clear language tags stay visible.",
                                    fontSize = 12.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                            Switch(
                                checked = profile.includeUnknownInStrictMode,
                                onCheckedChange = PersonalProfileStore::setIncludeUnknownInStrictMode,
                            )
                        }
                    }
                }
            }
        }

        // Multi-Select Language Grid
        item {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("SELECT MUSIC LANGUAGES", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = LangOrange)
                    FlowRow(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        MusicLanguage.entries.forEach { lang ->
                            val selected = lang in profile.preferredLanguages
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = if (selected) LangOrange.copy(alpha = 0.16f) else MaterialTheme.colorScheme.surface,
                                border = BorderStroke(
                                    if (selected) 1.5.dp else 1.dp,
                                    if (selected) Brush.linearGradient(listOf(LangRed, LangOrange))
                                    else Brush.linearGradient(listOf(MaterialTheme.colorScheme.outline.copy(alpha = 0.25f), MaterialTheme.colorScheme.outline.copy(alpha = 0.25f))),
                                ),
                                modifier = Modifier
                                    .clip(RoundedCornerShape(16.dp))
                                    .clickable {
                                        val next = if (selected) {
                                            profile.preferredLanguages - lang
                                        } else {
                                            profile.preferredLanguages + lang
                                        }
                                        PersonalProfileStore.setLanguagePreferences(next)
                                    },
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                ) {
                                    Text(
                                        text = lang.displayPair,
                                        fontWeight = if (selected) FontWeight.W700 else FontWeight.W500,
                                        fontSize = 13.5.sp,
                                    )
                                    if (selected) {
                                        Icon(SfIcons.Check, contentDescription = null, tint = LangRed, modifier = Modifier.size(16.dp))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        item {
            Text(
                text = "Note: Manual search, your playlists, favourites, downloaded songs, and listening history are never hidden or restricted by language filters. You can also correct any track's language from its menu.",
                fontSize = 12.5.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }

        item { Spacer(Modifier.height(96.dp)) }
    }
}

@Composable
private fun ModeOptionCard(
    title: String,
    subtitle: String,
    selected: Boolean,
    onClick: () -> Unit,
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = if (selected) LangOrange.copy(alpha = 0.14f) else MaterialTheme.colorScheme.surface.copy(alpha = 0.7f),
        border = BorderStroke(
            if (selected) 1.5.dp else 1.dp,
            if (selected) LangOrange else MaterialTheme.colorScheme.outline.copy(alpha = 0.2f),
        ),
        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).clickable(onClick = onClick),
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(title, fontWeight = FontWeight.W700, fontSize = 14.5.sp)
                Text(subtitle, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            if (selected) {
                Surface(shape = CircleShape, color = LangRed, modifier = Modifier.size(22.dp)) {
                    Icon(SfIcons.Check, contentDescription = null, tint = Color.White, modifier = Modifier.padding(4.dp))
                }
            }
        }
    }
}
