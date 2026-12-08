Sharaf Platform — Your window to the world
Version v255 — 8 December 2026.

Complete repository package expanding Sharaf's local assistant, existing exchange-rate alert centre, personal directory and dedicated emergency services while preserving the tested v253 exchange-rate engine.

v255 highlights:
- Retains v254 threshold alerts for parallel and official exchange rates; adds on-device reminders with optional browser notifications. Reminders are checked while the platform is open and do not run after it is closed.
- Personal Sharaf Directory supports local add/search/filter and JSON import/export; user-submitted entries are clearly labelled unverified.
- Dedicated emergency section lists 110 ambulance, 112 police and 113 fire contacts, with source links, basic guidance and the existing starter health-centre directory.
- Local assistant intents guide users to the new sections without claiming an external generative AI connection.

v253 exchange-rate engine:
- Probes LiraScope and Liraty concurrently and uses the first valid response.
- Falls back to the last saved market quote when both live providers are unavailable, clearly labelling it as cached rather than live.
- Shows an explicit no-data message instead of leaving the table in a permanent loading state.
- Preserves manual rate settings, locally stored products, and original purchase invoices. Product repricing runs only when a valid exchange-rate value actually changes.
- Shows new and old Syrian pounds together.
- The Liraty fallback is a Damascus reference and is not represented as an independently observed Homs quote.

Validation:
- New JavaScript module passed syntax checking.
- Mocked tests passed for primary source, fallback source, cached values, and total source failure.
- ZIP build and GitHub Pages deployment succeeded. Live API connectivity has not been tested from an Android handset and should be verified on the target network.

Read INSTALL-AR.txt before deployment. Export and verify a JSON backup before Android package updates. Do not clear app/site data merely to update the website.

Repository: https://github.com/sadman1984sad-pixel/daftar-alar3ar
Live site: https://sadman1984sad-pixel.github.io/daftar-alar3ar/
