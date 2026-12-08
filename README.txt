Sharaf Platform — Your window to the world
Version v253 — 8 December 2026.

Complete repository package with a reliability fix for exchange-rate retrieval and display.

v253 highlights:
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
