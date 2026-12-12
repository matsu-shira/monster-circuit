# Steam integration staging
The renderer sends earned achievement IDs through a restricted IPC bridge. The desktop adapter is optional and inactive unless MC_STEAM_APP_ID is configured and steamworks.js is installed and packaged. No real Steam App ID has been assigned here. Before release select and pin a compatible Steamworks binding, package its native binaries, configure the production App ID, test initialization and achievement activation with a Steam account, and configure Steam Auto-Cloud for the actual save format. Electron localStorage is not yet a Steam Cloud save implementation. Do not sync Chromium profile files blindly.

Achievement API IDs:
- FIRST_WIN
- WIN_10
- WIN_100
- WIN_500
- BOSS_7
- FLOOR_25
- BOSS_35
- FLOOR_49
- CLEAR_1
- CLEAR_3
- DEX_20
- DEX_40
- DEX_64
- RELIC_10
- RELIC_20
- RELIC_30
