import { describe, expect, it } from 'vitest';
import { VERIFIED_RELEASES } from '@/data/releasesFallback';
import { checksumVerifyCommands, formatFileSize } from './format';

describe('CasCade release metadata & formatting', () => {
  it('formats verified v1.6.0 APK file size accurately', () => {
    const v160 = VERIFIED_RELEASES.find((r) => r.version === '1.6.0');
    expect(v160).toBeDefined();
    expect(v160?.version_code).toBe(54);
    expect(v160?.package_name).toBe('com.isaisambavam.app');
    expect(v160?.file_size_bytes).toBe(45723110);
    expect(formatFileSize(v160!.file_size_bytes)).toBe('43.60 MiB (45,723,110 bytes)');
  });

  it('builds SHA-256 verification commands for the APK filename', () => {
    const cmds = checksumVerifyCommands('app-prod-arm64-v8a-release.apk');
    expect(cmds.powershell).toContain('app-prod-arm64-v8a-release.apk');
    expect(cmds.unix).toBe('sha256sum app-prod-arm64-v8a-release.apk');
  });
});
