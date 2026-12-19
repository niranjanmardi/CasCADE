export interface ReleaseRecord {
  id: number;
  version: string;
  version_code: number;
  platform: string;
  architecture: string;
  package_name: string;
  apk_filename: string;
  apk_url: string;
  file_size_bytes: number;
  sha256_checksum: string;
  release_notes: string;
  release_date: string;
  is_published: number;
  is_latest: number;
}

export const VERIFIED_RELEASES: ReleaseRecord[] = [
  {
    id: 1,
    version: '1.5.0',
    version_code: 54,
    platform: 'Android',
    architecture: 'arm64-v8a',
    package_name: 'com.isaisambavam.app',
    apk_filename: 'CasCade-v1.5.0-ARM64.apk',
    apk_url:
      import.meta.env.VITE_APK_DOWNLOAD_URL ||
      'https://github.com/niranjanmardi/CasCADE/releases/download/v1.5.0/CasCade-v1.5.0-ARM64.apk',
    file_size_bytes: 45959471,
    sha256_checksum: '2CBF87D3E4D4CBC24B0FF4AE88410A77794A2CAAEEA3C99D96A2EF007B29DCC4',
    release_notes:
      'Personalized animated startup sequence; Dynamic Bento Home feed; Dedicated Artists & Videos tabs; 5-tab navigation (Home, Explore, Artists, Videos, Library) with top-bar Search.',
    release_date: '2026-12-19',
    is_published: 1,
    is_latest: 1,
  },
  {
    id: 2,
    version: '1.4.0',
    version_code: 52,
    platform: 'Android',
    architecture: 'arm64-v8a',
    package_name: 'com.isaisambavam.app',
    apk_filename: 'CasCade-v1.4.0-ARM64.apk',
    apk_url: 'https://github.com/niranjanmardi/CasCADE/releases/download/v1.4.0/CasCade-v1.4.0-ARM64.apk',
    file_size_bytes: 45925927,
    sha256_checksum: 'HISTORICAL_RELEASE_VERIFY_ASSET',
    release_notes:
      'Elastic CasCade pull-to-refresh gesture, home recommendation persistence fixes, and Wrapped Listening Age stability improvements.',
    release_date: '2026-12-18',
    is_published: 1,
    is_latest: 0,
  },
  {
    id: 3,
    version: '1.3.3',
    version_code: 48,
    platform: 'Android',
    architecture: 'arm64-v8a',
    package_name: 'com.isaisambavam.app',
    apk_filename: 'CasCade-v1.3.3-ARM64.apk',
    apk_url: 'https://github.com/niranjanmardi/CasCADE/releases/download/v1.3.3/CasCade-v1.3.3-ARM64.apk',
    file_size_bytes: 45925903,
    sha256_checksum: 'HISTORICAL_RELEASE_VERIFY_ASSET',
    release_notes:
      'First-time animated onboarding flow with Name, Age, and Favourite Artist selection driving Home feed personalization.',
    release_date: '2026-12-18',
    is_published: 1,
    is_latest: 0,
  },
];
