# MONSTER CIRCUIT ｜ Steam販売素材 No.002

JOQMY ・ β1.4.10 ・ 2026-12-13 ・ 入稿前の候補

[紹介動画](Monster-Circuit-JP.mp4) ／ [スクリーンショット](../store-screenshots/) ／ [日本語ストア原稿](STORE_JA.md) ／ [配布物・検証記録](qa/) ／ [ライセンス・AI申告](RIGHTS_JA.md)

## 画像の使い分け

**寸法は暫定。** Steamworks公式サイトへの接続がHTTP 403で拒否され、最新仕様を照合できなかった。以下は作成したファイルの実寸。入稿前に [公式画像一覧](https://partner.steamgames.com/doc/store/assets?l=japanese)、[ストア画像](https://partner.steamgames.com/doc/store/assets/standard?l=japanese)、[ライブラリ画像](https://partner.steamgames.com/doc/store/assets/libraryassets?l=japanese) と管理画面で、必須枠、寸法、形式、セーフエリアを再確認する。

| 用途 | PNG実寸（px） | 確認ポイント |
|---|---:|---|
| [ヘッダーカプセル](art/header.png) | 920×430 | ストア上部。ライブラリヘッダーにも転用候補 |
| [小型カプセル](art/small.png) | 462×174 | 検索・一覧で縮小時の題字を確認 |
| [メインカプセル](art/main.png) | 1232×706 | ストアの大型掲載枠 |
| [縦型カプセル](art/vertical.png) | 748×896 | 縦長の特集枠 |
| [ストア背景](art/store-background.png) | 1438×810 | 任意候補。本文で隠れる位置を確認 |
| [ライブラリカプセル](art/library-capsule.png) | 600×900 | 所有ゲームの一覧 |
| [ライブラリヒーロー](art/library-hero.png) | 3840×1240 | 文字なし。中央にロゴ用の空間を確保 |
| [ライブラリロゴ](art/library-logo.png) | 1280×720 | 背景透過、中央配置候補。必要なら透明余白を入稿画面に合わせる |

題字は独自に描いたベクター文字。モンスターは既存WebPを縦横同率で配置。評価、価格、宣伝文句をカプセルに載せていない。小さいサムネイル、横長ディスプレイ、明暗テーマでの最終表示は未確認。

## 紹介動画の編集表

[公式トレーラー資料](https://partner.steamgames.com/doc/store/trailer?l=japanese) との最終照合も必要。MP4、H.264、1920×1080、60fps固定、74秒、AAC 48kHz。Chromiumの描画タイミングに応じて得た可変間隔の実画面を、静止区間のフレーム保持を含め60fpsに変換した。原画面の幅は1152～1920px。BGMは既存の draft、battle、boss1 を使用し、モノラル原音を左右同一の2チャンネルに収録した。

| 開始 | 内容 |
|---|---|
| 00:00 | タイトル、世界観 |
| 00:11 | レンタルチームの選択 |
| 00:17 | 属性を生かした技選択と戦闘 |
| 00:27 | 勝利後の交換、次の階へ |
| 00:34 | 遺物、ランダムイベント、図鑑 |
| 00:46 | 7階のボス戦 |
| 00:56 | 43階の戦闘 |
| 01:04 | 全50階の挑戦、タイトルとJOQMY |

## 再制作

リポジトリ直下で Playwright、Chromium、日本語フォント、Python 3、Pillow、FFmpeg（libx264、drawtext、DejaVu Sans Bold）を用意する。別端末で `python -m http.server 8000 --bind 127.0.0.1` を起動。必要に応じて CHROME にChromiumのパス、JP に @fontsource/noto-sans-jp の files ディレクトリを指定する。

```sh
FRAMES=/tmp/mc-trailer node tests/showcase.cjs
python tests/trailer.py /tmp/mc-trailer
node tests/store-art.cjs
```

撮影はテスト用ブラウザで行い、ゲーム状態を場面ごとに設定する。実際の連続プレイ記録ではない。再実行すると画像と動画を更新するため、生成後に誤字・見切れ・音量・ネタバレを確認する。

## No.003 ｜ 2026-12-13

[ストア設定・検証機・価格3案](STORE_PLAN_JA.md) ／ [入稿前の照合表](qa/INTAKE_JA.md) ／ [制作証憑台帳](qa/asset-evidence.csv)

[日本語紹介文](STORE_JA.md) には公開用の本文を収録。検討中の価格・未測定のPC要件・未確認のSteam連携は含めていない。
