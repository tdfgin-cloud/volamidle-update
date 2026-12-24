# Vo Lam Thu Thanh update channel

Channel id: `volam-thu-thanh-mobile`. Separate from the Idle channels
(`version.json`, `version_mobile.json`, `files/`, `files_mobile/` at repo
root) — never share version, manifest, payload dir or rollback between games.

- `version.json` — client polls only this file.
- `patch_manifest.json` — data package manifest (SHA-256 per file).
- `files/` — payload files listed in the manifest, data-relative paths.

Data updates install with backup + rollback; code (C#/Unity) changes ship
as a new APK installed over the old one (save kept). After updating, the
game plays 100% offline.
