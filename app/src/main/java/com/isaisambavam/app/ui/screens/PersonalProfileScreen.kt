package com.isaisambavam.app.ui.screens

import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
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
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.isaisambavam.app.data.personal.PersonalProfileStore
import com.isaisambavam.app.data.personal.WrappedAnalytics
import com.isaisambavam.app.data.personal.WrappedPeriod
import com.isaisambavam.app.data.personal.WrappedReport
import com.isaisambavam.app.data.stats.ListeningStats
import com.isaisambavam.app.ui.icons.SfIcons
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

private val ProfileOrange = Color(0xFFFF8A00)
private val ProfileRed = Color(0xFFE52325)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PersonalProfileScreen(
    contentPadding: PaddingValues = PaddingValues(),
    onOpenLanguages: () -> Unit,
    onOpenWrapped: () -> Unit,
    onEditArtists: () -> Unit = {},
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val profile by PersonalProfileStore.state.collectAsStateWithLifecycle()

    var nameField by remember(profile.displayName) { mutableStateOf(profile.displayName) }
    var ageField by remember(profile.age) { mutableStateOf(profile.age?.toString().orEmpty()) }
    var allTimeReport by remember { mutableStateOf<WrappedReport?>(null) }
    var confirmDeleteProfile by remember { mutableStateOf(false) }
    var confirmClearAnalytics by remember { mutableStateOf(false) }

    LaunchedEffect(profile) {
        allTimeReport = withContext(Dispatchers.IO) {
            WrappedAnalytics.buildReport(WrappedPeriod.ALL_TIME, profile)
        }
    }

    if (confirmDeleteProfile) {
        AlertDialog(
            onDismissRequest = { confirmDeleteProfile = false },
            title = { Text("Delete Local Profile?", fontWeight = FontWeight.W800) },
            text = {
                Text(
                    "This deletes only your local display name, optional age, and profile card.\n\n" +
                        "Your playlists, favourites, downloaded music, and listening history will NOT be deleted.",
                    fontSize = 14.sp,
                )
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        PersonalProfileStore.deleteProfile()
                        confirmDeleteProfile = false
                        Toast.makeText(context, "Local profile removed", Toast.LENGTH_SHORT).show()
                    },
                ) { Text("Delete Profile", color = ProfileRed, fontWeight = FontWeight.W700) }
            },
            dismissButton = {
                TextButton(onClick = { confirmDeleteProfile = false }) { Text("Cancel") }
            },
        )
    }

    if (confirmClearAnalytics) {
        AlertDialog(
            onDismissRequest = { confirmClearAnalytics = false },
            title = { Text("Clear Listening Analytics?", fontWeight = FontWeight.W800) },
            text = {
                Text(
                    "This removes all locally stored play counts, listening duration buckets, and CasCade Wrapped statistics. Your playlists and favourites remain untouched.",
                    fontSize = 14.sp,
                )
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        scope.launch {
                            withContext(Dispatchers.IO) {
                                ListeningStats.clearAll()
                                WrappedAnalytics.clearPersistedSnapshots()
                            }
                            allTimeReport = withContext(Dispatchers.IO) {
                                WrappedAnalytics.buildReport(WrappedPeriod.ALL_TIME, profile)
                            }
                            confirmClearAnalytics = false
                            Toast.makeText(context, "Listening analytics cleared", Toast.LENGTH_SHORT).show()
                        }
                    },
                ) { Text("Clear Data", color = ProfileRed, fontWeight = FontWeight.W700) }
            },
            dismissButton = {
                TextButton(onClick = { confirmClearAnalytics = false }) { Text("Cancel") }
            },
        )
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

        // Initials Avatar & Header Summary
        item {
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier.padding(18.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(64.dp)
                            .clip(CircleShape)
                            .background(Brush.linearGradient(listOf(ProfileRed, ProfileOrange))),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            text = profile.initials,
                            color = Color.White,
                            fontWeight = FontWeight.W900,
                            fontSize = 24.sp,
                        )
                    }
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            text = profile.displayName.ifBlank { "Guest Listener" },
                            fontWeight = FontWeight.W800,
                            fontSize = 20.sp,
                        )
                        Text(
                            text = buildString {
                                if (profile.age != null) append("Age ${profile.age} · ")
                                append("Local device profile")
                            },
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }

        // Edit Name & Optional Age
        item {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("PROFILE DETAILS", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = ProfileOrange)
                    OutlinedTextField(
                        value = nameField,
                        onValueChange = { nameField = it.take(40) },
                        label = { Text("Display Name") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Words),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = ageField,
                        onValueChange = { ageField = it.filter(Char::isDigit).take(3) },
                        label = { Text("Age (optional, 5–120)") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Button(
                            onClick = {
                                val parsedAge = ageField.toIntOrNull()?.takeIf { it in 5..120 }
                                PersonalProfileStore.updateProfile(nameField, parsedAge)
                                Toast.makeText(context, "Profile saved locally", Toast.LENGTH_SHORT).show()
                            },
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent, contentColor = Color.White),
                            contentPadding = PaddingValues(),
                            modifier = Modifier
                                .weight(1f)
                                .height(46.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(Brush.horizontalGradient(listOf(ProfileRed, ProfileOrange))),
                        ) {
                            Text("Save Profile", fontWeight = FontWeight.W700)
                        }
                        if (profile.age != null || ageField.isNotEmpty()) {
                            OutlinedButton(
                                onClick = {
                                    ageField = ""
                                    PersonalProfileStore.removeAge()
                                    Toast.makeText(context, "Age removed", Toast.LENGTH_SHORT).show()
                                },
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.height(46.dp),
                            ) {
                                Text("Remove Age")
                            }
                        }
                    }
                    Text(
                        text = "Privacy: Your name and age stay strictly on this device and are never sent to music providers or servers.",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }

        // Favourite Artists
        item {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f),
                modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).clickable(onClick = onEditArtists),
            ) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text("FAVOURITE ARTISTS", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = ProfileOrange)
                        Text("Edit >", fontWeight = FontWeight.W700, color = ProfileOrange, fontSize = 13.sp)
                    }
                    if (profile.selectedArtists.isEmpty()) {
                        Text(
                            text = "No artists selected yet. Tap to personalise Top Picks and recommendations.",
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    } else {
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            profile.selectedArtists.forEach { artist ->
                                Surface(
                                    shape = CircleShape,
                                    color = ProfileRed.copy(alpha = 0.12f),
                                    border = BorderStroke(1.dp, ProfileRed.copy(alpha = 0.38f)),
                                ) {
                                    Text(
                                        text = artist.name,
                                        fontSize = 12.5.sp,
                                        fontWeight = FontWeight.W600,
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // Preferred Music Languages
        item {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f),
                modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).clickable(onClick = onOpenLanguages),
            ) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text("PREFERRED LANGUAGES", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = ProfileOrange)
                        Text("Edit >", fontWeight = FontWeight.W700, color = ProfileOrange, fontSize = 13.sp)
                    }
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        profile.preferredLanguages.forEach { lang ->
                            Surface(
                                shape = CircleShape,
                                color = ProfileOrange.copy(alpha = 0.14f),
                                border = BorderStroke(1.dp, ProfileOrange.copy(alpha = 0.4f)),
                            ) {
                                Text(
                                    text = lang.displayPair,
                                    fontSize = 12.5.sp,
                                    fontWeight = FontWeight.W600,
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                )
                            }
                        }
                    }
                }
            }
        }

        // Listening Highlights + ISAI Wrapped Shortcut
        item {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = ProfileOrange.copy(alpha = 0.12f),
                border = BorderStroke(1.dp, ProfileOrange.copy(alpha = 0.4f)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("LISTENING SNAPSHOT", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = ProfileRed)
                    val rep = allTimeReport
                    Text("Total listening time: ${WrappedAnalytics.formatDurationReadable(rep?.totalMinutes ?: 0L)}", fontWeight = FontWeight.W600)
                    rep?.favouriteDecade?.let { dec ->
                        Text("Favourite music era: ${dec}s", fontWeight = FontWeight.W600)
                    }
                    rep?.topFiveArtists?.firstOrNull()?.let { artist ->
                        Text("Most played artist: ${artist.title}", fontWeight = FontWeight.W600)
                    }
                    Text(
                        text = "Scroll to the bottom of Home to experience your cinematic CasCade Wrapped.",
                        fontSize = 12.5.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }

        // Analytics Privacy & Profile Lifecycle Actions
        item {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("ANALYTICS & PRIVACY", fontSize = 11.5.sp, letterSpacing = 1.4.sp, fontWeight = FontWeight.W700, color = ProfileOrange)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Record Listening Analytics", fontWeight = FontWeight.W600)
                            Text("Counts active playback locally for CasCade Wrapped", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Switch(
                            checked = profile.analyticsEnabled,
                            onCheckedChange = PersonalProfileStore::setAnalyticsEnabled,
                        )
                    }
                    OutlinedButton(
                        onClick = onOpenWrapped,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("Open CasCade Wrapped")
                    }
                    OutlinedButton(
                        onClick = { confirmClearAnalytics = true },
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("Clear Listening Analytics", color = ProfileRed)
                    }
                    if (profile.hasProfile) {
                        OutlinedButton(
                            onClick = { confirmDeleteProfile = true },
                            shape = RoundedCornerShape(14.dp),
                            border = BorderStroke(1.dp, ProfileRed.copy(alpha = 0.5f)),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("Delete Local Profile", color = ProfileRed, fontWeight = FontWeight.W700)
                        }
                    }
                }
            }
        }

        item { Spacer(Modifier.height(96.dp)) }
    }
}
