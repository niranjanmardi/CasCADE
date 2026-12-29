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
    id: 2,
    version: '1.6.0',
    version_code: 54,
    platform: 'Android',
    architecture: 'arm64-v8a',
    package_name: 'com.isaisambavam.app',
    apk_filename: 'app-prod-arm64-v8a-release.apk',
    apk_url:
      import.meta.env.VITE_APK_DOWNLOAD_URL ||
      'https://github.com/niranjanmardi/CasCADE/releases/download/v1.6.0/app-prod-arm64-v8a-release.apk',
    file_size_bytes: 45723110,
    sha256_checksum: '8CCE65943A335405FB7D28A85151E8394E7801459F2133CC2554748AAF47477C',
    release_notes:
      'Major release featuring a refined Liquid Glass interface, improved music playback and recovery reliability, smoother navigation and responsiveness, and overall stability fixes.',
    release_date: '2026-12-29',
    is_published: 1,
    is_latest: 1,
  },
  {
    id: 1,
    version: '1.5.0',
    version_code: 54,
    platform: 'Android',
    architecture: 'arm64-v8a',
    package_name: 'com.isaisambavam.app',
    apk_filename: 'CasCade-v1.5.0-ARM64.apk',
    apk_url:
      'https://github.com/niranjanmardi/CasCADE/releases/download/v1.5.0/CasCade-v1.5.0-ARM64.apk',
    file_size_bytes: 45959471,
    sha256_checksum: '6E3DC9F6B709F4CEB8214AD329EE12624B9FAE50173419A777EEAEBD8FEFD6E2',
    release_notes:
      'Signature Light theme & Liquid Glass defaults; Personalized animated startup sequence; Dynamic Bento Home feed; Dedicated Artists & Videos tabs; Hardened playback initialization; 5-tab navigation (Home, Explore, Artists, Videos, Library).',
    release_date: '2026-12-19',
    is_published: 1,
    is_latest: 0,
  },
];
