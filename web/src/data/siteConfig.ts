const rawApiBase = (import.meta.env.VITE_API_BASE_URL || '/api').trim().replace(/\/+$/, '');

export const SITE_CONFIG = {
  brandName: 'CasCade',
  projectName: 'CasCade Official',
  tagline: 'Music. Mood. Movement.',
  secondaryTagline: 'Your Music. Your Mood. Your CasCade.',
  developerName: 'Niranjan V',
  githubUsername: 'niranjanmardi',
  githubRepoUrl: import.meta.env.VITE_GITHUB_REPO_URL || 'https://github.com/niranjanmardi/CasCADE',
  siteUrl:
    import.meta.env.VITE_SITE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://cascade-official.onrender.com'),
  apkDownloadUrl:
    import.meta.env.VITE_APK_DOWNLOAD_URL ||
    'https://github.com/niranjanmardi/CasCADE/releases/download/v1.6.0/app-prod-arm64-v8a-release.apk',
  contactEmail: import.meta.env.VITE_CONTACT_EMAIL || 'mardidravik@gmail.com',
  apiBaseUrl: rawApiBase || '/api',
} as const;
