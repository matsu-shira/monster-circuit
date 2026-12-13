# MONSTER CIRCUIT — Credits / Rights review
Status: INTERNAL DRAFT — not cleared for commercial release.

- Game design, development and story: attribution and ownership to be confirmed by project owner.
- Monster, boss, relic and story artwork: see ASSET_RIGHTS.csv. Individual origins, generation records and commercial permissions not yet verified.
- Music: eight MP3 files; source and commercial redistribution permissions not yet verified.
- Sound effects: index.html uses Web Audio oscillators and procedurally generated noise buffers for effects and story ambience. Source inspection found these synthesis paths; code ownership and final package review remain pending.
- Fonts: index.html declares system-ui/sans-serif and Georgia/serif; no @font-face declaration found. No font redistribution is required by these declarations. Verify final package inventory.
- Electron: upstream MIT license; bundled Chromium and other third-party notices must be retained and reviewed in final build.
- electron-builder: build tooling; verify installed version and license inventory.
- Steamworks binding: optional staging adapter only; verify binding license and Valve terms before integration.
- Marketing concept: AI-generated draft; not actual screenshots. Keep generation records and verify final artwork and claims.

Release gates: complete asset provenance and commercial rights; verify code ownership and third-party notices; review game name/trademark; prepare accurate Steam AI disclosure where applicable; approve final credits; verify final distributable includes required notices. Do not publish as cleared until all gates are satisfied.

## Owner provenance confirmation
- Artwork (106 WebP): identify generator/creator, account or license terms at creation, source references and any third-party material.
- Music (8 MP3): identify generator/creator, plan/license at creation, and commercial game redistribution permission.
- Do not mark assets cleared solely because they were AI-generated or stored in this repository.
