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
    sha256_checksum: '2C9BEF7A4AB4C892C857F9AF257A978C29A3423B4FC85F5DF4631A864AE1A92B',
    release_notes:
      'Signature Light theme & Liquid Glass defaults; Personalized animated startup sequence; Dynamic Bento Home feed; Dedicated Artists & Videos tabs; Hardened playback initialization; 5-tab navigation (Home, Explore, Artists, Videos, Library).',
    release_date: '2026-12-19',
    is_published: 1,
    is_latest: 1,
  },
];
