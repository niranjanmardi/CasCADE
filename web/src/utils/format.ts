export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Unknown';
  const mib = bytes / (1024 * 1024);
  if (mib >= 1) return `${mib.toFixed(2)} MiB (${bytes.toLocaleString('en-US')} bytes)`;
  const kib = bytes / 1024;
  return `${kib.toFixed(1)} KiB`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function checksumVerifyCommands(filename: string): { powershell: string; unix: string } {
  return {
    powershell: `Get-FileHash .\\${filename} -Algorithm SHA256`,
    unix: `sha256sum ${filename}`,
  };
}
