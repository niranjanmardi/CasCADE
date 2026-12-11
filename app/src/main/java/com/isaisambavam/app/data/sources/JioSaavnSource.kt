package com.isaisambavam.app.data.sources

import com.isaisambavam.app.data.TrackLog
import com.isaisambavam.app.data.jiosaavn.JioSaavnService
import com.isaisambavam.app.data.jiosaavn.prioritizeExplicit
import com.isaisambavam.app.data.model.Song

private const val TAG = "ISAISambavam"

class JioSaavnSource(
    override val config: SourceConfig,
) : MusicSource, SourceRegistry.ConfigBacked {

    override val configId: String get() = config.id
    override val kind: SourceKind get() = SourceKind.JIOSAAVN
    override val displayName: String get() = config.label.ifBlank { SourceKind.JIOSAAVN.label }

    /** Always Ok since the API endpoints don't need authentication to search. */
    override suspend fun health(): SourceHealth = SourceHealth.Ok()

    /** [waitForAll] and [request] are moot: one endpoint, one catalogue, no tiers to ask at. */
    override suspend fun search(
        query: String,
        limit: Int,
        waitForAll: Boolean,
        request: StreamRequest?,
        target: TrackMatcher.Target?,
    ): List<Song> = emptyList()

    override suspend fun stream(trackId: String, request: StreamRequest): SourceStream? = null

    private companion object {
        /**
         * The lowest rendition worth taking over YouTube.
         *
         * JioSaavn files a track at 48, 96, 160 or 320. The first two are below
         * what YouTube already serves, so taking one is a downgrade dressed as
         * an upgrade.
         */
        const val MIN_USABLE_KBPS = 96
    }
}
