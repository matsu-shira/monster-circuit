# MONSTER CIRCUIT — Credits / Rights review
Status: INTERNAL DRAFT — not cleared for commercial release.

- Game design, development and story: attribution and ownership to be confirmed by project owner.
- Monster, boss, relic and story artwork: see ASSET_RIGHTS.csv. Project owner confirms ChatGPT/Codex as the creation tools for all artwork; individual generation records and third-party rights review remain pending.
- Music: eight MP3 files; Project owner confirms ChatGPT/Codex as the creation tools; individual generation records and third-party rights review remain pending.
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

## Steam content survey — draft (not submitted)
Pre-generated AI: Yes. AI-assisted artwork (monster, boss, relic and story illustrations), background music, and AI-assisted development and narrative writing. The game uses fixed assets and programmed opponent behavior; no live generative AI service is intended during gameplay. Verify against final build before submission.

Japanese: 本作では開発時に生成AIを活用し、モンスター・ボス・遺物・ストーリーのイラスト、BGM、物語および開発作業を制作しています。ゲームプレイ中に生成AIサービスを使用してコンテンツを生成する機能はありません。

Proposed credits: Game planning and direction — project owner (display name pending). Development and asset creation assistance — ChatGPT and Codex. No endorsement or partnership implied.

References reviewed 2026-12-13: https://partner.steamgames.com/doc/gettingstarted/contentsurvey?l=japanese ; https://openai.com/policies/terms-of-use/ . Output ownership terms do not guarantee non-infringement or statutory copyright. Final review and actual Steam submission remain pending.
