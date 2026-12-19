import { VERIFIED_RELEASES, type ReleaseRecord } from '@/data/releasesFallback';
import { SITE_CONFIG } from '@/data/siteConfig';

export interface DownloadStats {
  totalClicks: number;
  totalDownloads: number;
  byVersion: Array<{ version: string; clicks: number; downloads: number }>;
  liveFromApi: boolean;
}

export interface ReviewItem {
  id: number;
  display_name: string;
  rating: number;
  title: string;
  body: string;
  helpful_count: number;
  created_at: string;
  status?: 'pending' | 'approved' | 'rejected' | 'hidden';
  report_count?: number;
}

export interface ReviewsResponse {
  reviews: ReviewItem[];
  page: number;
  pageSize: number;
  totalApproved: number;
  averageRating: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
  liveFromApi: boolean;
}

export interface AdminOverview {
  totalClicks: number;
  totalDownloads: number;
  latestVersion: string;
  approvedReviews: number;
  pendingReviews: number;
  averageRating: number;
  bugReports: number;
  featureRequests: number;
  contactMessages: number;
}

export interface BugReportItem {
  id: number;
  category: string;
  title: string;
  description: string;
  app_version: string;
  contact_email: string | null;
  status: 'open' | 'in_review' | 'resolved' | 'closed';
  created_at: string;
}

export interface FeatureRequestItem {
  id: number;
  title: string;
  description: string;
  contact_email: string | null;
  status: 'submitted' | 'planned' | 'in_development' | 'released' | 'declined';
  created_at: string;
}

export interface ContactMessageItem {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'replied' | 'archived';
  created_at: string;
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${SITE_CONFIG.apiBaseUrl}${path}`, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export async function fetchReleases(): Promise<{ releases: ReleaseRecord[]; liveFromApi: boolean }> {
  try {
    const res = await apiFetch<{ releases: ReleaseRecord[] }>('/releases');
    if (Array.isArray(res.releases) && res.releases.length > 0) {
      return { releases: res.releases, liveFromApi: true };
    }
  } catch {
    // Fallback to verified release manifest when running without live API server
  }
  return { releases: VERIFIED_RELEASES, liveFromApi: false };
}

export async function fetchDownloadStats(): Promise<DownloadStats> {
  try {
    const res = await apiFetch<Omit<DownloadStats, 'liveFromApi'>>('/downloads/stats');
    return { ...res, liveFromApi: true };
  } catch {
    return { totalClicks: 0, totalDownloads: 0, byVersion: [], liveFromApi: false };
  }
}

export async function trackDownloadEvent(
  version: string,
  eventType: 'click' | 'success',
): Promise<{ apkUrl?: string; totalDownloads?: number; totalClicks?: number } | null> {
  try {
    return await apiFetch('/downloads/track', {
      method: 'POST',
      keepalive: true,
      body: JSON.stringify({ version, eventType }),
    });
  } catch {
    return null;
  }
}

export async function fetchReviews(page = 1, limit = 6): Promise<ReviewsResponse> {
  try {
    const res = await apiFetch<Omit<ReviewsResponse, 'liveFromApi'>>(
      `/reviews?page=${page}&limit=${limit}`,
    );
    return { ...res, liveFromApi: true };
  } catch {
    return {
      reviews: [],
      page: 1,
      pageSize: limit,
      totalApproved: 0,
      averageRating: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      liveFromApi: false,
    };
  }
}

export async function submitReview(payload: {
  displayName: string;
  rating: number;
  title: string;
  body: string;
  website?: string;
}): Promise<{ message: string }> {
  return apiFetch('/reviews', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function voteReviewHelpful(id: number): Promise<void> {
  await apiFetch(`/reviews/${id}/helpful`, { method: 'POST' });
}

export async function reportReview(id: number): Promise<void> {
  await apiFetch(`/reviews/${id}/report`, { method: 'POST' });
}

export async function submitBugReport(payload: {
  category: string;
  title: string;
  description: string;
  appVersion: string;
  contactEmail?: string;
  website?: string;
}): Promise<{ message: string }> {
  return apiFetch('/feedback/bug', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function submitFeatureRequest(payload: {
  title: string;
  description: string;
  contactEmail?: string;
  website?: string;
}): Promise<{ message: string }> {
  return apiFetch('/feedback/feature', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}): Promise<{ message: string }> {
  return apiFetch('/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminLogin(password: string): Promise<string> {
  const res = await apiFetch<{ token: string }>('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  return res.token;
}

function adminHeaders(token: string): HeadersInit {
  return { authorization: `Bearer ${token}` };
}

export async function fetchAdminOverview(token: string): Promise<AdminOverview> {
  return apiFetch('/admin/overview', { headers: adminHeaders(token) });
}

export async function fetchAdminReviews(token: string): Promise<ReviewItem[]> {
  const res = await apiFetch<{ reviews: ReviewItem[] }>('/admin/reviews', {
    headers: adminHeaders(token),
  });
  return res.reviews;
}

export async function moderateReview(
  token: string,
  id: number,
  status: 'approved' | 'rejected' | 'hidden',
): Promise<void> {
  await apiFetch(`/admin/reviews/${id}`, {
    method: 'PATCH',
    headers: adminHeaders(token),
    body: JSON.stringify({ status }),
  });
}

export async function deleteReview(token: string, id: number): Promise<void> {
  await apiFetch(`/admin/reviews/${id}`, {
    method: 'DELETE',
    headers: adminHeaders(token),
  });
}

export async function fetchAdminFeedback(token: string): Promise<{
  bugs: BugReportItem[];
  features: FeatureRequestItem[];
  messages: ContactMessageItem[];
}> {
  return apiFetch('/admin/feedback', { headers: adminHeaders(token) });
}

export async function updateBugStatus(
  token: string,
  id: number,
  status: BugReportItem['status'],
): Promise<void> {
  await apiFetch(`/admin/bugs/${id}`, {
    method: 'PATCH',
    headers: adminHeaders(token),
    body: JSON.stringify({ status }),
  });
}

export async function updateFeatureStatus(
  token: string,
  id: number,
  status: FeatureRequestItem['status'],
): Promise<void> {
  await apiFetch(`/admin/features/${id}`, {
    method: 'PATCH',
    headers: adminHeaders(token),
    body: JSON.stringify({ status }),
  });
}

export async function updateContactStatus(
  token: string,
  id: number,
  status: ContactMessageItem['status'],
): Promise<void> {
  await apiFetch(`/admin/contact/${id}`, {
    method: 'PATCH',
    headers: adminHeaders(token),
    body: JSON.stringify({ status }),
  });
}

export async function fetchAdminReleases(token: string): Promise<ReleaseRecord[]> {
  const res = await apiFetch<{ releases: ReleaseRecord[] }>('/admin/releases', {
    headers: adminHeaders(token),
  });
  return res.releases;
}

export async function createAdminRelease(
  token: string,
  payload: {
    version: string;
    versionCode: number;
    architecture: string;
    apkFilename: string;
    apkUrl: string;
    fileSizeBytes: number;
    sha256Checksum: string;
    releaseNotes: string;
    releaseDate: string;
    isPublished: boolean;
    isLatest: boolean;
  },
): Promise<void> {
  await apiFetch('/admin/releases', {
    method: 'POST',
    headers: adminHeaders(token),
    body: JSON.stringify(payload),
  });
}

export async function updateAdminRelease(
  token: string,
  id: number,
  payload: {
    apkUrl?: string;
    sha256Checksum?: string;
    releaseNotes?: string;
    isPublished?: boolean;
    isLatest?: boolean;
  },
): Promise<void> {
  await apiFetch(`/admin/releases/${id}`, {
    method: 'PATCH',
    headers: adminHeaders(token),
    body: JSON.stringify(payload),
  });
}
