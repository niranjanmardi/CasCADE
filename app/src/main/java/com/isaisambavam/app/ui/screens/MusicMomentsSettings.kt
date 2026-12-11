package com.isaisambavam.app.ui.screens

import android.Manifest
import android.app.TimePickerDialog
import android.os.Build
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.NotificationsActive
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Translate
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.isaisambavam.app.R
import com.isaisambavam.app.notifications.MusicMessageProvider
import com.isaisambavam.app.notifications.MusicMomentsFrequency
import com.isaisambavam.app.notifications.MusicMomentsLanguage
import com.isaisambavam.app.notifications.MusicMomentsNotifier
import com.isaisambavam.app.notifications.MusicMomentsPreferences
import com.isaisambavam.app.notifications.MusicMomentsScheduler
import com.isaisambavam.app.ui.components.IosSwitch
import java.time.LocalTime
import java.time.format.DateTimeFormatter
import java.time.format.FormatStyle

/**
 * Modular settings rows for ISAI Music Moments notifications, reusing the app's
 * existing SearchableSettingsGroup, SettingsRow, RowDivider, and SegmentedControl primitives.
 */
@Composable
internal fun SettingsGroupScope.musicMomentsSettingsRows() {
    val context = LocalContext.current
    val state by MusicMomentsPreferences.state.collectAsStateWithLifecycle()

    val enableAfterPermission: () -> Unit = {
        MusicMomentsPreferences.setEnabled(true)
        MusicMomentsScheduler.sync(context, replaceExisting = true)
    }

    val testAfterPermission: () -> Unit = {
        val sample = MusicMessageProvider.selectNextMessage(
            language = state.language,
            lastMessageId = state.lastMessageId,
        )
        val shown = MusicMomentsNotifier.showNotification(context, sample.text)
        Toast.makeText(
            context,
            context.getString(
                if (shown) R.string.music_moments_test_sent else R.string.music_moments_permission_needed,
            ),
            Toast.LENGTH_SHORT,
        ).show()
    }

    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission(),
    ) { granted ->
        if (granted) {
            enableAfterPermission()
        } else {
            MusicMomentsPreferences.markPermissionDeclined()
            MusicMomentsScheduler.cancel(context)
            Toast.makeText(
                context,
                context.getString(R.string.music_moments_permission_needed),
                Toast.LENGTH_SHORT,
            ).show()
        }
    }

    val testPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission(),
    ) { granted ->
        if (granted) {
            testAfterPermission()
        } else {
            Toast.makeText(
                context,
                context.getString(R.string.music_moments_permission_needed),
                Toast.LENGTH_SHORT,
            ).show()
        }
    }

    val toggleEnabled: (Boolean) -> Unit = { turnOn ->
        if (!turnOn) {
            MusicMomentsPreferences.setEnabled(false)
            MusicMomentsScheduler.cancel(context)
        } else if (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            !MusicMomentsNotifier.hasNotificationPermission(context)
        ) {
            if (state.permissionDeclined) {
                Toast.makeText(
                    context,
                    context.getString(R.string.music_moments_permission_denied_settings),
                    Toast.LENGTH_LONG,
                ).show()
            } else {
                permissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        } else {
            enableAfterPermission()
        }
    }

    val enableTitle = stringResource(R.string.music_moments_enable)
    row(enableTitle, "music moments", "notifications", "reminders") {
        SettingsRow(
            icon = Icons.Rounded.Notifications,
            title = enableTitle,
            subtitle = stringResource(R.string.music_moments_enable_subtitle),
            trailing = {
                IosSwitch(
                    checked = state.enabled,
                    onCheckedChange = toggleEnabled,
                )
            },
            onClick = { toggleEnabled(!state.enabled) },
        )
    }

    val languageTitle = stringResource(R.string.music_moments_language)
    row(languageTitle, "english", "tanglish", "mixed", "language") {
        SettingsRow(
            icon = Icons.Rounded.Translate,
            title = languageTitle,
        )
        SegmentedControl(
            options = MusicMomentsLanguage.entries.map { it.localizedLabel() },
            selectedIndex = MusicMomentsLanguage.entries.indexOf(state.language),
            onSelect = { index ->
                MusicMomentsPreferences.setLanguage(MusicMomentsLanguage.entries[index])
                if (state.enabled) MusicMomentsScheduler.sync(context, replaceExisting = true)
            },
            modifier = Modifier.padding(start = 52.dp, end = 16.dp, bottom = 14.dp),
        )
    }

    val frequencyTitle = stringResource(R.string.music_moments_frequency)
    row(frequencyTitle, "daily", "weekly", "schedule") {
        SettingsRow(
            icon = Icons.Rounded.Schedule,
            title = frequencyTitle,
        )
        SegmentedControl(
            options = MusicMomentsFrequency.entries.map { it.localizedLabel() },
            selectedIndex = MusicMomentsFrequency.entries.indexOf(state.frequency),
            onSelect = { index ->
                MusicMomentsPreferences.setFrequency(MusicMomentsFrequency.entries[index])
                if (state.enabled) MusicMomentsScheduler.sync(context, replaceExisting = true)
            },
            modifier = Modifier.padding(start = 52.dp, end = 16.dp, bottom = 14.dp),
        )
    }

    val timeTitle = stringResource(R.string.music_moments_preferred_time)
    row(timeTitle, "time", "schedule") {
        SettingsRow(
            icon = Icons.Rounded.Schedule,
            title = timeTitle,
            subtitle = stringResource(R.string.music_moments_preferred_time_subtitle),
            value = formatLocalTime(state.preferredHour, state.preferredMinute),
            onClick = {
                TimePickerDialog(
                    context,
                    { _, hourOfDay, minute ->
                        MusicMomentsPreferences.setPreferredTime(hourOfDay, minute)
                        if (state.enabled) MusicMomentsScheduler.sync(context, replaceExisting = true)
                    },
                    state.preferredHour,
                    state.preferredMinute,
                    android.text.format.DateFormat.is24HourFormat(context),
                ).show()
            },
        )
    }

    val quietHoursTitle = stringResource(R.string.music_moments_quiet_hours)
    row(quietHoursTitle, "quiet", "night", "dnd", "sleep") {
        SettingsRow(
            icon = Icons.Rounded.Schedule,
            title = quietHoursTitle,
            subtitle = stringResource(
                R.string.music_moments_quiet_hours_subtitle,
                formatLocalTime(state.quietStartHour, 0),
                formatLocalTime(state.quietEndHour, 0),
            ),
            trailing = {
                IosSwitch(
                    checked = state.quietHoursEnabled,
                    onCheckedChange = { enabled ->
                        MusicMomentsPreferences.setQuietHoursEnabled(enabled)
                        if (state.enabled) MusicMomentsScheduler.sync(context, replaceExisting = true)
                    },
                )
            },
            onClick = {
                val next = !state.quietHoursEnabled
                MusicMomentsPreferences.setQuietHoursEnabled(next)
                if (state.enabled) MusicMomentsScheduler.sync(context, replaceExisting = true)
            },
        )
    }

    if (state.quietHoursEnabled) {
        val quietStartTitle = stringResource(R.string.music_moments_quiet_start)
        row(quietStartTitle, "quiet", "start", divided = false) {
            SettingsRow(
                title = quietStartTitle,
                value = formatLocalTime(state.quietStartHour, 0),
                onClick = {
                    TimePickerDialog(
                        context,
                        { _, hourOfDay, _ ->
                            MusicMomentsPreferences.setQuietHours(hourOfDay, state.quietEndHour)
                            if (state.enabled) MusicMomentsScheduler.sync(context, replaceExisting = true)
                        },
                        state.quietStartHour,
                        0,
                        android.text.format.DateFormat.is24HourFormat(context),
                    ).show()
                },
            )
        }
        val quietEndTitle = stringResource(R.string.music_moments_quiet_end)
        row(quietEndTitle, "quiet", "end", divided = false) {
            SettingsRow(
                title = quietEndTitle,
                value = formatLocalTime(state.quietEndHour, 0),
                onClick = {
                    TimePickerDialog(
                        context,
                        { _, hourOfDay, _ ->
                            MusicMomentsPreferences.setQuietHours(state.quietStartHour, hourOfDay)
                            if (state.enabled) MusicMomentsScheduler.sync(context, replaceExisting = true)
                        },
                        state.quietEndHour,
                        0,
                        android.text.format.DateFormat.is24HourFormat(context),
                    ).show()
                },
            )
        }
    }

    val previewTitle = stringResource(R.string.music_moments_preview)
    row(previewTitle, "preview", "sample") {
        val previewMessage = remember(state.language) {
            MusicMessageProvider.messagesFor(state.language).first().text
        }
        MusicMomentPreviewCard(
            title = previewTitle,
            message = previewMessage,
        )
    }

    val sendTestTitle = stringResource(R.string.music_moments_send_test)
    row(sendTestTitle, "test", "send") {
        SettingsRow(
            icon = Icons.Rounded.NotificationsActive,
            title = sendTestTitle,
            subtitle = stringResource(R.string.music_moments_send_test_subtitle),
            onClick = {
                if (
                    Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
                    !MusicMomentsNotifier.hasNotificationPermission(context)
                ) {
                    testPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                } else {
                    testAfterPermission()
                }
            },
        )
    }
}

@Composable
private fun MusicMomentPreviewCard(
    title: String,
    message: String,
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp),
    ) {
        Text(
            text = title,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Spacer(modifier = Modifier.height(8.dp))
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(14.dp))
                .background(MaterialTheme.colorScheme.surface)
                .border(0.75.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(14.dp))
                .padding(horizontal = 14.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.14f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = Icons.Rounded.Notifications,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(18.dp),
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "ISAI Sambavam \uD83C\uDFB5",
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = message,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

@Composable
private fun MusicMomentsLanguage.localizedLabel(): String = stringResource(
    when (this) {
        MusicMomentsLanguage.ENGLISH -> R.string.music_moments_lang_english
        MusicMomentsLanguage.TANGLISH -> R.string.music_moments_lang_tanglish
        MusicMomentsLanguage.MIXED -> R.string.music_moments_lang_mixed
    },
)

@Composable
private fun MusicMomentsFrequency.localizedLabel(): String = stringResource(
    when (this) {
        MusicMomentsFrequency.DAILY -> R.string.music_moments_freq_daily
        MusicMomentsFrequency.EVERY_TWO_DAYS -> R.string.music_moments_freq_two_days
        MusicMomentsFrequency.WEEKLY -> R.string.music_moments_freq_weekly
    },
)

private fun formatLocalTime(hour: Int, minute: Int): String =
    LocalTime.of(hour.coerceIn(0, 23), minute.coerceIn(0, 59))
        .format(DateTimeFormatter.ofLocalizedTime(FormatStyle.SHORT))
