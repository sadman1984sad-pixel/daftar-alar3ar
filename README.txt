Sharaf Platform – Your Window to the World
Current repository release: v125

Current release note
- v125 restores native vertical page scrolling on Android by removing overscroll suppression.
- The last-open-section restoration behavior is retained.
- The release identifier is recorded in VERSION.txt.

Application files
- index.html: application entry point.
- manifest.webmanifest: PWA name, display settings and installed-app icons.
- service-worker.js: offline cache and application resource handling.
- icon-sharaf-192.png and icon-sharaf-512.png: icons referenced by the web app manifest.

Repository maintenance
- Older, unreferenced root-level development files were moved to archive/legacy-files for safekeeping; they were not permanently deleted.
- Files referenced by the manifest or service worker are intentionally retained, including similarly named icon assets.
- Historical release notes are kept in CHANGELOG-v*.txt and README-AR.txt.
- Repository housekeeping and README edits do not create a new application release.

Publishing
- Keep the GitHub Pages source configured to the main branch and the correct publishing folder.
- The published source must contain index.html at its root.
- After publishing application changes, verify page scrolling, section navigation, offline loading and the installed-app icons on a phone.

Repository: https://github.com/sadman1984sad-pixel/daftar-alar3ar
