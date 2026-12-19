package com.isaisambavam.app.ui.wrapped

import android.graphics.Bitmap
import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import coil3.compose.AsyncImage
import com.isaisambavam.app.data.model.artworkAt
import com.isaisambavam.app.data.personal.MusicAgeResult
import com.isaisambavam.app.data.personal.PersonalProfileState
import com.isaisambavam.app.data.personal.PersonalProfileStore
import com.isaisambavam.app.data.personal.WrappedAnalytics
import com.isaisambavam.app.data.personal.WrappedPeriod
import com.isaisambavam.app.data.personal.WrappedReport
import com.isaisambavam.app.ui.icons.SfIcons
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.Locale

private val WrappedOrange = Color(0xFFFF8A00)
private val WrappedRed = Color(0xFFE52325)

@Composable
fun IsaiWrappedScreen(
    contentPadding: PaddingValues = PaddingValues(),
    onOpenLanguagePrefs: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val profile by PersonalProfileStore.state.collectAsStateWithLifecycle()
    var selectedPeriod by remember { mutableStateOf(WrappedPeriod.YEARLY) }
    var report by remember { mutableStateOf<WrappedReport?>(null) }
    var loading by remember { mutableStateOf(true) }
    var showStory by remember { mutableStateOf(false) }
    var showFormulaDialog by remember { mutableStateOf(false) }
    var showShareDialog by remember { mutableStateOf(false) }

    LaunchedEffect(selectedPeriod, profile) {
        loading = true
        report = withContext(Dispatchers.IO) {
            WrappedAnalytics.buildReport(selectedPeriod, profile)
        }
        loading = false
    }

    if (showFormulaDialog) {
        MusicAgeFormulaDialog(onDismiss = { showFormulaDialog = false })
    }

    val currentReport = report
    if (showShareDialog && currentReport != null) {
        WrappedShareDialog(
            report = currentReport,
            profile = profile,
            onDismiss = { showShareDialog = false },
        )
    }

    if (showStory && currentReport != null) {
        IsaiWrappedStoryScreen(
            report = currentReport,
            profile = profile,
            onOpenShare = {
                showStory = false
                showShareDialog = true
            },
            onExit = { showStory = false },
        )
        return
    }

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
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Column {
                    Text(
                        text = "CasCade WRAPPED",
                        fontWeight = FontWeight.W900,
                        fontSize = 18.sp,
                        letterSpacing = 1.5.sp,
                        style = TextStyle(brush = Brush.horizontalGradient(listOf(WrappedRed, WrappedOrange))),
                    )
                    Text(
                        text = "Local & Private Listening Recap",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                IconButton(onClick = { showFormulaDialog = true }) {
                    Icon(SfIcons.Info, contentDescription = "About Music Age", tint = MaterialTheme.colorScheme.onBackground)
                }
            }
        }

        // Period selector pills: Monthly / Yearly / All-Time
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                WrappedPeriod.entries.forEach { period ->
                    val selected = period == selectedPeriod
                    Surface(
                        shape = CircleShape,
                        color = if (selected) WrappedOrange.copy(alpha = 0.18f) else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f),
                        border = BorderStroke(
                            1.dp,
                            if (selected) WrappedOrange else MaterialTheme.colorScheme.outline.copy(alpha = 0.2f),
                        ),
                        modifier = Modifier
                            .weight(1f)
                            .clip(CircleShape)
                            .clickable { selectedPeriod = period },
                    ) {
                        Text(
                            text = period.label,
                            fontWeight = if (selected) FontWeight.W700 else FontWeight.W500,
                            fontSize = 13.5.sp,
                            color = if (selected) WrappedRed else MaterialTheme.colorScheme.onSurface,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.padding(vertical = 10.dp, horizontal = 8.dp),
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                        )
                    }
                }
            }
        }

        if (selectedPeriod == WrappedPeriod.YEARLY && currentReport != null && !currentReport.isYearEndRecapAvailable) {
            item {
                Text(
                    text = "Live preview of your ${java.time.LocalDate.now().year} listening story (full year-end recap arrives each December).",
                    fontSize = 12.5.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        if (loading) {
            item {
                Box(
                    modifier = Modifier.fillMaxWidth().padding(vertical = 48.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    CircularProgressIndicator(color = WrappedOrange)
                }
            }
        } else if (currentReport == null || !currentReport.hasAnyListeningData) {
            item {
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(
                        modifier = Modifier.padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Text(
                            text = "No listening history recorded yet",
                            fontWeight = FontWeight.W700,
                            fontSize = 18.sp,
                            color = MaterialTheme.colorScheme.onBackground,
                        )
                        Text(
                            text = MusicAgeResult.INSUFFICIENT_DATA_MESSAGE,
                            fontSize = 14.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                        )
                    }
                }
            }
        } else {
            // Story & Share CTA Row
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Button(
                        onClick = { showStory = true },
                        shape = RoundedCornerShape(18.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent, contentColor = Color.White),
                        contentPadding = PaddingValues(),
                        modifier = Modifier
                            .weight(1f)
                            .height(50.dp)
                            .clip(RoundedCornerShape(18.dp))
                            .background(Brush.horizontalGradient(listOf(WrappedRed, WrappedOrange))),
                    ) {
                        Text("Play Wrapped Story", fontWeight = FontWeight.W800, fontSize = 14.5.sp)
                    }
                    OutlinedButton(
                        onClick = { showShareDialog = true },
                        shape = RoundedCornerShape(18.dp),
                        border = BorderStroke(1.dp, WrappedOrange.copy(alpha = 0.6f)),
                        modifier = Modifier.height(50.dp),
                    ) {
                        Text("Share Card", fontWeight = FontWeight.W700, fontSize = 14.sp, color = WrappedOrange)
                    }
                }
            }

            // Core Totals Grid
            item {
                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Text("LISTENING SUMMARY", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = WrappedOrange)
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            WrappedMetric(WrappedAnalytics.formatDurationCompact(currentReport.totalMinutes), "Listening Time")
                            WrappedMetric("${currentReport.totalPlays}", if (currentReport.totalPlays == 1) "Play" else "Plays")
                            WrappedMetric("${currentReport.uniqueSongs}", if (currentReport.uniqueSongs == 1) "Song" else "Songs")
                        }
                    }
                }
            }

            // Music Age Card
            item {
                MusicAgeOverviewCard(
                    report = currentReport,
                    onShowFormula = { showFormulaDialog = true },
                )
            }

            // Era Personality Card
            currentReport.eraPersonality?.let { era ->
                item {
                    Surface(
                        shape = RoundedCornerShape(22.dp),
                        color = WrappedOrange.copy(alpha = 0.12f),
                        border = BorderStroke(1.dp, WrappedOrange.copy(alpha = 0.35f)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("ERA VIBE", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = WrappedRed)
                            Text(era.title, fontSize = 22.sp, fontWeight = FontWeight.W900, color = MaterialTheme.colorScheme.onBackground)
                            Text(era.message, fontSize = 14.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            currentReport.favouriteDecade?.let { dec ->
                                Text("Top Decade: ${dec}s", fontSize = 13.sp, fontWeight = FontWeight.W600, color = WrappedOrange)
                            }
                        }
                    }
                }
            }

            // Most Played Song & Top 5 Songs
            if (currentReport.topFiveSongs.isNotEmpty()) {
                item {
                    Surface(
                        shape = RoundedCornerShape(22.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Text("TOP SONGS", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = WrappedOrange)
                            currentReport.topFiveSongs.forEachIndexed { idx, ranked ->
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                                ) {
                                    Text("#${idx + 1}", fontWeight = FontWeight.W800, color = WrappedOrange, modifier = Modifier.width(28.dp))
                                    AsyncImage(
                                        model = ranked.song.artworkAt(120),
                                        contentDescription = ranked.song.title,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier.size(44.dp).clip(RoundedCornerShape(10.dp)),
                                    )
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(ranked.song.title, fontWeight = FontWeight.W700, fontSize = 14.5.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                        Text(ranked.song.artist, fontSize = 12.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    }
                                    Text("${ranked.plays}x", fontWeight = FontWeight.W600, fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                            }
                        }
                    }
                }
            }

            // Top Artists & Album & Language
            if (currentReport.topFiveArtists.isNotEmpty() || currentReport.mostListenedLanguage != null) {
                item {
                    Surface(
                        shape = RoundedCornerShape(22.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            if (currentReport.topFiveArtists.isNotEmpty()) {
                                Text("TOP ARTISTS", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = WrappedOrange)
                                currentReport.topFiveArtists.forEachIndexed { idx, artist ->
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                        Text("#${idx + 1}  ${artist.title}", fontWeight = FontWeight.W600, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f))
                                        Text(WrappedAnalytics.formatTrackDurationShort(artist.ms), color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 13.sp)
                                    }
                                }
                            }
                            currentReport.favouriteAlbum?.let { album ->
                                Spacer(Modifier.height(4.dp))
                                Text("FAVOURITE ALBUM", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = WrappedOrange)
                                Text("${album.title} · ${WrappedAnalytics.formatTrackDurationShort(album.ms)}", fontWeight = FontWeight.W600)
                            }
                            currentReport.mostListenedLanguage?.let { lang ->
                                Spacer(Modifier.height(4.dp))
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Column {
                                        Text("MOST LISTENED LANGUAGE", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = WrappedOrange)
                                        Text("${lang.language.englishName} (${lang.language.nativeLabel})", fontWeight = FontWeight.W700)
                                    }
                                    TextButton(onClick = onOpenLanguagePrefs) {
                                        Text("Preferences", color = WrappedOrange)
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Oldest & Newest Track
            if (currentReport.oldestSong != null || currentReport.newestSong != null) {
                item {
                    Surface(
                        shape = RoundedCornerShape(22.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("TIMELINE HIGHLIGHTS", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = WrappedOrange)
                            currentReport.oldestSong?.let {
                                Text("Oldest song played: ${it.song.song.title} (${it.releaseYear})", fontSize = 14.sp, fontWeight = FontWeight.W600)
                            }
                            currentReport.newestSong?.let {
                                Text("Newest song played: ${it.song.song.title} (${it.releaseYear})", fontSize = 14.sp, fontWeight = FontWeight.W600)
                            }
                        }
                    }
                }
            }

            item { Spacer(Modifier.height(96.dp)) }
        }
    }
}

@Composable
private fun WrappedMetric(value: String, label: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(value, fontWeight = FontWeight.W900, fontSize = 22.sp, color = MaterialTheme.colorScheme.onBackground)
        Text(label, fontSize = 11.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun MusicAgeOverviewCard(
    report: WrappedReport,
    onShowFormula: () -> Unit,
) {
    val result = report.musicAge
    val coveragePct = (result.coverageFraction * 100f).toInt()
    Surface(
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f),
        border = BorderStroke(1.dp, Brush.horizontalGradient(listOf(WrappedRed.copy(alpha = 0.6f), WrappedOrange.copy(alpha = 0.6f)))),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("MUSIC AGE", fontSize = 12.sp, letterSpacing = 1.5.sp, fontWeight = FontWeight.W800, color = WrappedOrange)
                TextButton(onClick = onShowFormula, contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp)) {
                    Text("How is this calculated?", fontSize = 12.sp, color = WrappedOrange)
                }
            }

            if (result.eligible && result.musicAge != null) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.Bottom,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Column {
                        Text(
                            text = "${result.musicAge}",
                            fontSize = 54.sp,
                            fontWeight = FontWeight.W900,
                            style = TextStyle(brush = Brush.horizontalGradient(listOf(WrappedRed, WrappedOrange))),
                        )
                        result.averageSongAge?.let { avg ->
                            Text(
                                text = "Average Song Age: ${String.format(Locale.US, "%.1f", avg)} years",
                                fontSize = 14.sp,
                                fontWeight = FontWeight.W600,
                                color = MaterialTheme.colorScheme.onBackground,
                            )
                        }
                    }
                    report.ageComparison?.let { cmp ->
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = WrappedOrange.copy(alpha = 0.14f),
                        ) {
                            Column(modifier = Modifier.padding(12.dp), horizontalAlignment = Alignment.End) {
                                Text("Actual Age: ${cmp.actualAge}", fontWeight = FontWeight.W700, fontSize = 13.5.sp)
                                val diffVal = kotlin.math.abs(cmp.differenceYears)
                                val diffText = when {
                                    cmp.differenceYears > 0 -> "+$diffVal yrs diff"
                                    cmp.differenceYears < 0 -> "$diffVal yrs fresher"
                                    else -> "Exact match"
                                }
                                Text(diffText, fontSize = 12.5.sp, color = WrappedRed, fontWeight = FontWeight.W700)
                            }
                        }
                    }
                }
                report.ageComparison?.let { cmp ->
                    Text(cmp.summaryLine, fontSize = 13.5.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            } else {
                Text(
                    text = result.insufficientReason ?: MusicAgeResult.INSUFFICIENT_DATA_MESSAGE,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.W600,
                    color = MaterialTheme.colorScheme.onBackground,
                )
            }

            Text(
                text = "Release-year coverage: ${result.qualifiedTracksWithYear}/${result.totalQualifiedTracks} qualified tracks ($coveragePct%)",
                fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

@Composable
private fun MusicAgeFormulaDialog(onDismiss: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("How Music Age Works", fontWeight = FontWeight.W800) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    "Music Age is a playful, transparent look at the era of songs you listen to most—never a judgment or estimate of real-world age or maturity.",
                    fontSize = 14.sp,
                )
                Text(
                    "1. Weighted Release Year = Sum(Track Original Year × Listening Time) / Total Listening Time\n" +
                        "2. Average Song Age = Current Year − Weighted Release Year\n" +
                        "3. Music Age = Round(Average Song Age + 18)",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.W600,
                )
                Text(
                    "The value 18 is a fixed entertainment reference offset. Tracks missing verified original release years (or remaster/compilation re-issues) are excluded, and at least 10 qualified tracks with reliable release years are needed.",
                    fontSize = 12.5.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) { Text("Got it", color = WrappedOrange) }
        },
    )
}

@Composable
fun WrappedShareDialog(
    report: WrappedReport,
    profile: PersonalProfileState,
    onDismiss: () -> Unit,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var options by remember { mutableStateOf(WrappedShareOptions()) }

    val previewBitmap by produceState<Bitmap?>(initialValue = null, report, profile, options) {
        value = withContext(Dispatchers.Default) {
            WrappedShareCardGenerator.renderBitmap(report, profile, options)
        }
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false),
    ) {
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth(0.94f)
                .padding(vertical = 20.dp),
        ) {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text("Share Wrapped Card", fontWeight = FontWeight.W800, fontSize = 19.sp)
                    IconButton(onClick = onDismiss) {
                        Icon(SfIcons.Close, contentDescription = "Close")
                    }
                }

                // Format toggle
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    WrappedCardFormat.entries.forEach { fmt ->
                        val active = options.format == fmt
                        Surface(
                            shape = CircleShape,
                            color = if (active) WrappedOrange.copy(alpha = 0.16f) else MaterialTheme.colorScheme.surfaceVariant,
                            border = BorderStroke(1.dp, if (active) WrappedOrange else Color.Transparent),
                            modifier = Modifier
                                .weight(1f)
                                .clip(CircleShape)
                                .clickable { options = options.copy(format = fmt) },
                        ) {
                            Text(
                                text = if (fmt == WrappedCardFormat.STORY) "Story 9:16" else "Square 1:1",
                                fontWeight = FontWeight.W700,
                                fontSize = 13.sp,
                                color = if (active) WrappedRed else MaterialTheme.colorScheme.onSurface,
                                textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                                modifier = Modifier.padding(vertical = 9.dp),
                            )
                        }
                    }
                }

                // High-res Preview
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(260.dp)
                        .clip(RoundedCornerShape(18.dp))
                        .background(Color(0xFF100605)),
                    contentAlignment = Alignment.Center,
                ) {
                    val bmp = previewBitmap
                    if (bmp != null) {
                        Image(
                            bitmap = bmp.asImageBitmap(),
                            contentDescription = "Wrapped Share Card Preview",
                            contentScale = ContentScale.Fit,
                            modifier = Modifier
                                .aspectRatio(options.format.widthPx.toFloat() / options.format.heightPx.toFloat(), matchHeightConstraintsFirst = true),
                        )
                    } else {
                        CircularProgressIndicator(color = WrappedOrange)
                    }
                }

                // Privacy & stat switches (actual age & name hidden by default!)
                ShareToggleRow("Music Age", options.includeMusicAge) {
                    options = options.copy(includeMusicAge = it)
                }
                if (report.ageComparison != null) {
                    ShareToggleRow("Show Actual Age (hidden by default)", options.includeActualAge) {
                        options = options.copy(includeActualAge = it)
                    }
                }
                if (profile.displayName.isNotBlank()) {
                    ShareToggleRow("Show Display Name (hidden by default)", options.includeDisplayName) {
                        options = options.copy(includeDisplayName = it)
                    }
                }
                ShareToggleRow("Favourite Artist", options.includeFavouriteArtist) {
                    options = options.copy(includeFavouriteArtist = it)
                }
                ShareToggleRow("Favourite Era", options.includeFavouriteEra) {
                    options = options.copy(includeFavouriteEra = it)
                }
                ShareToggleRow("Listening Time", options.includeListeningTime) {
                    options = options.copy(includeListeningTime = it)
                }
                ShareToggleRow("Favourite Language", options.includeFavouriteLanguage) {
                    options = options.copy(includeFavouriteLanguage = it)
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    OutlinedButton(
                        onClick = {
                            val bmp = previewBitmap ?: return@OutlinedButton
                            scope.launch {
                                val res = withContext(Dispatchers.IO) {
                                    WrappedShareCardGenerator.saveToGallery(context, bmp, options.format)
                                }
                                Toast.makeText(
                                    context,
                                    if (res.isSuccess) "Saved to Pictures/CasCade" else "Save failed",
                                    Toast.LENGTH_SHORT,
                                ).show()
                            }
                        },
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.weight(1f).height(48.dp),
                    ) {
                        Text("Save Image", fontWeight = FontWeight.W700)
                    }

                    Button(
                        onClick = {
                            val bmp = previewBitmap ?: return@Button
                            scope.launch {
                                withContext(Dispatchers.IO) {
                                    WrappedShareCardGenerator.shareCard(context, bmp, options.format)
                                }
                            }
                        },
                        shape = RoundedCornerShape(16.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent, contentColor = Color.White),
                        contentPadding = PaddingValues(),
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(Brush.horizontalGradient(listOf(WrappedRed, WrappedOrange))),
                    ) {
                        Text("Share", fontWeight = FontWeight.W800)
                    }
                }
            }
        }
    }
}

@Composable
private fun ShareToggleRow(
    label: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, fontSize = 14.sp, modifier = Modifier.weight(1f))
        Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
}
