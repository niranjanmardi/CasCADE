import { describe, expect, it } from 'vitest';
import { VERIFIED_RELEASES } from '@/data/releasesFallback';
import { checksumVerifyCommands, formatFileSize } from './format';

describe('CasCade release metadata & formatting', () => {
  it('formats verified v1.5.0 APK file size accurately', () => {
    const v150 = VERIFIED_RELEASES.find((r) => r.version === '1.5.0');
    expect(v150).toBeDefined();
    expect(v150?.version_code).toBe(54);
    expect(v150?.package_name).toBe('com.isaisambavam.app');
    expect(v150?.file_size_bytes).toBe(45959471);
    expect(formatFileSize(v150!.file_size_bytes)).toBe('43.83 MiB (45,959,471 bytes)');
  });

  it('builds SHA-256 verification commands for the APK filename', () => {
    const cmds = checksumVerifyCommands('CasCade-v1.5.0-ARM64.apk');
    expect(cmds.powershell).toContain('CasCade-v1.5.0-ARM64.apk');
    expect(cmds.unix).toBe('sha256sum CasCade-v1.5.0-ARM64.apk');
  });
});
