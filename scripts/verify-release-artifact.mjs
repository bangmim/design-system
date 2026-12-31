import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';

const artifactDirectory = resolve(process.argv[2] ?? '.release-artifacts');
const manifestPath = resolve(process.argv[3] ?? join(artifactDirectory, 'SHA256SUMS'));

const manifest = await readFile(manifestPath, 'utf8');
const entries = manifest
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter(Boolean)
  .map((line, index) => {
    const match = /^(?<digest>[a-f0-9]{64})\s+(?<file>.+)$/.exec(line);
    if (!match?.groups) {
      throw new Error(`Invalid SHA256SUMS entry at line ${index + 1}`);
    }
    return { digest: match.groups.digest, file: match.groups.file };
  });

// One tarball per published package: design-tokens, design-core, design-web.
const expectedArtifacts = 3;
if (entries.length !== expectedArtifacts) {
  throw new Error(`Expected exactly ${expectedArtifacts} release artifacts, found ${entries.length}`);
}

for (const entry of entries) {
  const artifactPath = join(artifactDirectory, basename(entry.file));
  const content = await readFile(artifactPath);
  const actualDigest = createHash('sha256').update(content).digest('hex');
  if (actualDigest !== entry.digest) {
    throw new Error(`Checksum mismatch for ${entry.file}: expected ${entry.digest}, got ${actualDigest}`);
  }
  console.log(`Release artifact verified: ${entry.file}`);
}

console.log(`Release artifact verification passed: ${entries.length} files`);
