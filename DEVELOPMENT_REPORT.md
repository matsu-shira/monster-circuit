# MONSTER CIRCUIT 開発報告

開発者 JOQMY ｜ 日付・タスク別に記録し、新しい報告を上に追加する。

## 2026-12-13 ｜ No.005 ｜ 初回操作・属性相性の改善と回帰検証

対象 dev/random-events。No.005の実装後、属性相性テストが交代ボタンまで取得し、存在しない技の power を参照して失敗した。tests/smoke.cjs の対象を技グリッドに限定し、onclick の技番号を照合するよう修正した。本体・バランス・素材・保存形式は変更していない。

- [修正コミット dc8b4d4](https://github.com/matsu-shira/monster-circuit/commit/dc8b4d46ebb5b5dbd3ea0ee7c57f7be5910f834e)
- [CI 49083305820](https://github.com/matsu-shira/monster-circuit/actions/runs/49083305820)：smoke、quality、balance-pilot、performance、deploy は成功。既存の公開ワークフローが Pages に自動反映した。公開画面の直接確認は未実施。
- Windowsビルドとシミュレーター整合性は直前の a5265b2 で成功。修正コミットでの再実行は未確認。Windows実機、第三者試遊、素材権利、Steam実同期は引き続き未確認。
- main へのマージ、Steam申請・支払いは行っていない。RC1移行は保留。次工程は Windows 実機チェックと初見試遊の準備、素材証憑確認。

## 2026-12-13 ｜ No.004 ｜ 購入者目線の評価と商品品質

**β1.4.10を維持。初戦の開始手順を最優先で改善したい。** JOQMY。対象は dev/random-events の 210a1f1。ゲーム本体、戦闘バランス、画像、音源の変更なし。Steam登録・支払い・公開は行っていない。

- [評価・再現手順・改善案・測定記録](qa/004/README.md) ｜ Linux Chromiumでタイトルから通常速度で7勝し、8階の再編成を確認。高速で10階のイベント、11階の交換を経て12階へ進んだ。別走で1階敗北と再挑戦を確認。37手の処理待ち中央値は通常1,113ms、高速315ms。初見の第三者による試遊は未実施。
- 最大の懸念は、レリック未選択で3体を選ぶと開始ボタンを押しても説明が出ないこと。上へ戻り選択すれば進行可能。次いで複合相性の0.25倍も「半減」となる表示、戦闘ログと交換情報の見づらさを優先したい。デザインや用語の比較と修正文案を資料に収録した。
- BGM切替と消音を確認。8曲の音量差は最大1.0 LU。効果音の聞こえ方と演出との同期はWindows実機で要試聴。
- [類似10作品の内容・価格・レビュー傾向と出典](qa/004/MARKET_JA.md) ｜ Steam日本向けストアへの接続が403となり、過去の米国価格と全言語集計を参照。レビュー本文の標本確認は2作品。580円は導入重視、980円は初回操作の改善・試遊を条件に第一候補、1,480円は継続意向の裏付け待ち。価格未確定。
- [GitHub Actions](https://github.com/matsu-shira/monster-circuit/actions) ｜ 本体 210a1f1 と dev/store-media 27b1793 の各先頭コミットに対する取得結果はともに0件。最新実行の成否は未確認。今回の操作検証でCIの合格判定はしていない。
- 次工程では初見試遊、Windows実機での音声・表示確認、日本の現行価格とCI履歴の再照合を行う。No.003のRC1保留を継続する。

## 2026-12-13 ｜ No.003 ｜ Steam販売ページ整備・RC1移行判定

**RC1への移行は保留し、β1.4.10を維持する。** JOQMY。両難易度で通しプレイに成功したが、Windows実機検証が残る。正式公開、申請、支払い、価格確定、mainへのマージは行っていない。

### 完了した作業・取得先

- 販売素材 [dev/store-media 27b1793](https://github.com/matsu-shira/monster-circuit/tree/27b179322ec6afcc5ba154fcc19bfb56475a768b/steam) で短い紹介文と詳細を更新。3体のレンタル編成、勝利後の交換、7戦ごとの契約更新を軸にした。[ストア設定案](https://github.com/matsu-shira/monster-circuit/blob/27b179322ec6afcc5ba154fcc19bfb56475a768b/steam/STORE_PLAN_JA.md) にジャンル、タグ、日本語UI、1人用、Windows x64、最低・推奨環境の試験候補を整理。実測前の性能は未確定。
- 本体 [dev/random-events e366b1b](https://github.com/matsu-shira/monster-circuit/commit/e366b1ba33ee9c3bd064bebc25dce63297560c6c) で検証側の難易度指定と演出用乱数の消費を本体に合わせた。CIに通常画面操作の通しテストを追加。本体、バランス、絵、BGM、セーブ形式は無変更。
- [検証結果と再実行手順](qa/003/README.md) ／ [Windows実機チェック表PDF](qa/003/Windows-JA.pdf) ／ [チェック表の本文](WINDOWS_CHECKLIST_JA.md) ／ [長期保管手順](qa/003/ARCHIVE_JA.md)。No.003添付の保管ZIPに未署名のWindows両形式、通知原文、販売素材、検証記録、ソースと照合値をまとめる。公開リポジトリにEXEは置かない。
- [入稿照合表](https://github.com/matsu-shira/monster-circuit/blob/27b179322ec6afcc5ba154fcc19bfb56475a768b/steam/qa/INTAKE_JA.md) に画像16点、74秒のMP4の確認値を記載。No.002の制作目標と一致したため再生成していない。
- Windows両形式の内部からElectronのMIT許諾文、Chromiumの第三者通知とアプリ本体を取り出して照合した。[権利・AI申告案](https://github.com/matsu-shira/monster-circuit/blob/27b179322ec6afcc5ba154fcc19bfb56475a768b/steam/RIGHTS_JA.md) と個別の制作証憑台帳を更新。画像106点・音楽8点は既存台帳とファイルが一致したが、すべて商用利用の証憑確認待ち。

### テスト結果

| 難易度 | 戦略型の試行数 | 49階突破 | 50階クリア | 通しプレイ |
|---|---:|---:|---:|---|
| スタンダード | 10,000 | 2,902（29.02%） | 847（8.47%） | シード656、交換1回、イベント選択5回 |
| ハード | 10,000 | 1,029（10.29%） | 150（1.50%） | シード543、交換2回、イベント選択3回 |

- いずれも打ち切り0。49階突破目標との差は−0.98、＋0.29ポイント。シード501～750の各難易度でNode版とChromium版の集計と記録した操作列が一致した。
- 通しプレイは交換とイベントを含むクリア例を選び、ゲーム内の高速設定で全50階を順に操作。25階の再読込・再開、ボス8戦、クリア後の再読込で50勝・制覇1回の保存を確認。階層の直接移動は使っていない。勝率は別途各1万走から算出した。
- 保存ファイル・IPCとChromium上の模擬同期回帰テストは合格。実際のSteam同期は未実施。

### 価格候補（未決定）

| 候補 | メリット | 留意点 |
|---|---|---|
| 580円 | 初めての購入負担が小さい | 同じ売上には多くの販売本数が必要 |
| 980円 | 2難易度と編成の反復性を訴求しやすい | 低価格案よりも内容の説明が重要 |
| 1,480円 | 1本当たりの収入と割引余地が大きい | 遊べる時間や仕上がりへの期待が高まる |

### 未完了事項・次工程

1. 両形式のWindows実機チェックを行い、起動・セーブ・復元・再起動を優先してRC1移行を再判定する。WebKit取得はHTTP 403、GitHub Actionsは対象コミットの実行一覧が空で成否未確認。対応環境で再検証する。
2. Steamworks公式の4ページがHTTP 403のため入稿判断は暫定。最新仕様と実際のプレビューを確認し、権利証憑とAI利用申告を確定する。
3. 保管ZIPを所有者限定の別媒体に複製して照合する。外部保管先への転送は未実施。試遊結果と購入意向を確認して価格を検討する。

## 2026-12-13 ｜ No.002 ｜ Steam販売素材と品質管理

**β1.4.10の販売候補を制作し、クラウドセーブの追加回帰テストをCIに組み込んだ。** 開発者はJOQMY。No.001の本体ビルドを引き継ぎ、ゲーム本体、バランス、バージョン、既存イラスト、BGMに変更はない。mainへのマージ、Steamへの申請・支払いは行っていない。

### 完了した作業・成果物の取得先

販売素材は [dev/store-media の 7d0f0c2](https://github.com/matsu-shira/monster-circuit/tree/7d0f0c2b0de28334c85a3b1c0fe5684bba0402d8/steam) に保存した。

| 成果物 | 内容 |
|---|---|
| [販売用スクリーンショット](https://github.com/matsu-shira/monster-circuit/tree/7d0f0c2b0de28334c85a3b1c0fe5684bba0402d8/store-screenshots) | 1920×1080のPNG8枚。初撃後のHP・残り使用回数、選択済みの3体、交換先などを見せる構図に変更。14階ボスと43階戦闘を採用し、最終ボスと結末は除外。 |
| [日本語紹介動画](https://github.com/matsu-shira/monster-circuit/blob/7d0f0c2b0de28334c85a3b1c0fe5684bba0402d8/steam/Monster-Circuit-JP.mp4) | 74秒。タイトル・世界観、選択、属性戦闘、交換、遺物、イベント、図鑑、7階ボス、高階層、全50階への挑戦、JOQMY表記。既存BGMを3曲使用。 |
| [画像候補](https://github.com/matsu-shira/monster-circuit/tree/7d0f0c2b0de28334c85a3b1c0fe5684bba0402d8/steam/art) | カプセル5種、ストア背景、ライブラリヒーロー、透過ロゴ。既存WebPの縦横比を保ち、新規の題字と組み合わせた。用途と暫定寸法は販売素材のREADMEに記載。 |
| [ストア紹介文](https://github.com/matsu-shira/monster-circuit/blob/7d0f0c2b0de28334c85a3b1c0fe5684bba0402d8/steam/STORE_JA.md) | 短い紹介文と詳細説明。64種類のモンスター、160種類の技、30種類の遺物、全50階層、2難易度と戦略上の選択を紹介。 |
| [ライセンスとAI利用申告資料](https://github.com/matsu-shira/monster-circuit/blob/7d0f0c2b0de28334c85a3b1c0fe5684bba0402d8/steam/RIGHTS_JA.md) | 制作時と配布時の確認項目、第三者通知、素材の証憑、生成AI利用申告の草案。 |
| [Windows版の取得案内と検証記録](https://github.com/matsu-shira/monster-circuit/tree/7d0f0c2b0de28334c85a3b1c0fe5684bba0402d8/steam/qa) | No.001の実行ファイルの保管場所、テスト記録ZIP、照合値、Actionsの成果物名と取得手順、今回の回帰テストログと動画情報。 |

撮影は一時データで場面を指定し、ゲーム本体の描画と戦闘処理を収録した。連続した通しプレイではない。撮影・編集・画像生成の手順は販売素材のREADMEと `tests/showcase.cjs`、`tests/trailer.py`、`tests/store-art.cjs` に保存した。

### 変更内容とテスト結果

- 本体 [dev/random-events の 5e48eab](https://github.com/matsu-shira/monster-circuit/commit/5e48eabb5680749dbcbf0b6e862b6c0098114d6f) で `.github/workflows/game-tests.yml` を更新。既存のファイルテストに加え、スモークテスト直前に `tests/cloud-renderer.cjs` を実行し、同じログに両方の結果を残す。追加テストはローカルChromiumで合格した。
- PNG16枚を読み込み、寸法と構図を確認。ロゴの透過も確認した。動画の初回出力でフレーム数にずれがあり、撮影中に一時的に異なる寸法となったフレームを除いて再出力した。H.264 1920×1080、60fps固定、全4,440フレームをデコードし、AAC音声と映像の長さがともに74秒であることを確認した。元の収録間隔は可変で、静止場面を含む。
- No.001のWindows両形式とZIP2件のSHA-256が保存値と一致した。No.002の一括・画像別ZIP3件も展開検査に合格した。

### 未完了事項と次工程への提案

1. Steamworks公式資料の取得がHTTP 403で拒否された。画像仕様は暫定のため、入稿前に現行の寸法、必須枠、表示範囲を公式資料と管理画面で照合する。
2. GitHubの対象コミット別Actions照会で実行一覧が空だったため、CI成否は未確認。WebKitも配布先のHTTP 403で再取得できず、iPhone相当のテストは未実施。対応環境で再実行する。
3. Windows実機での両形式の動作とSteam上の動画・画像表示は未確認。実行ファイルの長期保管先も決める。
4. 権利台帳の画像106点・音楽8点は最終確認待ち。制作記録、商用利用条件、第三者通知を確認し、AI利用申告案を確定する。

## 2026-12-13 ｜ No.001 ｜ β1.4.10 開発・Steam販売準備

**開発版を生成し、両開発ブランチへの反映を確認した。** Windows実機での検証、公開状況の確認、商用利用の権利確認が残っている。

### 完了した作業と変更内容

- 本体 `dev/random-events` の β1.4.9（`0069f1b`）と販売素材 `dev/store-media`（`02c536f`）の差分と履歴を確認。既存の保存処理と撮影コードを活用した。
- [15fdbcb](https://github.com/matsu-shira/monster-circuit/commit/15fdbcb) で `index.html` の起動時に、戦績や遺物の補完前の保存値を同期ファイルと比較するよう修正。復元後の再起動で同じ競合が再発する問題に対応した。戦闘処理中の終了時にも直近の保存済みデータを同期対象にした。
- PC側を選ぶ際、退避中にPCデータが変われば同期ファイルの更新を中止するようにした。復元とロールバックでは不要なキーを先に削除し、空き容量を確保する。比較画面に旧形式とバックアップの階層表示を追加し、`tests/cloud-renderer.cjs` に回帰テストを追加した。
- [97a405f](https://github.com/matsu-shira/monster-circuit/commit/97a405f) でゲーム画面、HTMLタイトル、`package.json` を β1.4.10 に統一し、作者を JOQMY と明記。モンスター64体、技160種類、遺物30種類、全50階層、戦闘バランス、イラスト、BGMを維持した。
- 販売素材ブランチに本体を取り込み（`e469719`）、[7c56cd6](https://github.com/matsu-shira/monster-circuit/commit/7c56cd6) で `tests/store-screenshots.cjs` とPNG8枚を保存。撮影用にゲーム状態を指定し、実画面を撮影した。画像生成・合成は行わず、最終ボスを除外した。
- Windows x64のインストーラー版とポータブル版を生成した。mainへのマージ、強制更新、公開ワークフローの変更は行っていない。

### テスト結果

| 項目 | 実施環境と結果 |
|---|---|
| 基本動作・戦闘 | PC版Chromiumでオープニング、スキップ、選択、全160技、交換、イベント、階層進行、再読込が合格。画像106点をデコードできた。 |
| セーブ・復元 | ファイル・IPCテストとブラウザ上の模擬同期で初回保存、終了時同期、競合、両側の選択、退避、書き込み失敗時のロールバック、再起動が合格。β1.4.9の戦闘・遺物の引き継ぎと5秒ごとの保存も確認。 |
| 起動制御・Steam | Electronの二重起動防止と終了処理、Steam連携はモックで合格。 |
| 表示・性能 | Chromiumで1280×720、1920×1080、3840×2160を確認。設定画面の反復開閉でDOM要素数は489で一定。並行ビルド中の読込時間は3回で約381～1,858ミリ秒。 |
| バランス | 基本テストは通常・ハード各20走。拡張テストは2難易度×3条件×2方策×100走で計1,200走。別途、シード501～750でChromium版とNode.js版の結果が両難易度で一致。 |
| Windows成果物 | 両EXEのアーカイブ検査に合格。内包するゲーム本体（ASAR）の一致を確認。展開したファイルをオフラインのChromiumで起動し、保存・終了・再起動後の読込を確認。 |
| 販売画像 | 全8枚が1920×1080のPNGであることを検査し、構図と表示を目視確認。 |

戦略型の damage 方策で、49階を突破した回数を全試行数で割った。プレイヤーの実測値とは区別する。

| 難易度 | 49階突破数 | 突破率 | 目標 |
|---|---:|---:|---:|
| ノーマル | 81 / 250 | 32.4% | 30% |
| ハード | 34 / 250 | 13.6% | 10% |

### 成果物の取得先

- [本体ソース（β1.4.10）](https://github.com/matsu-shira/monster-circuit/tree/97a405f1463922a633dc5f6e68e54c401c52e43a)
- [販売画像8枚と撮影手順](https://github.com/matsu-shira/monster-circuit/tree/7c56cd6c483594a4a2cfb01d3f13bf69f7769b13/store-screenshots) ｜ 通常戦闘、7階ボス、モンスター選択・交換、遺物選択、ランダムイベント、図鑑、43階戦闘。
- No.001の完了報告に添付したファイルは、開発時のクラウド作業環境の `/workspace/shared/downloads/MC-1.4.10/` に保存した。下記ファイルはGitHubに同梱していない。作業環境の保存期間に依存する。

| ファイル | 内容 |
|---|---|
| `Monster-Circuit-Setup-1.4.10.exe` | Windows x64 インストーラー |
| `Monster-Circuit-Portable-1.4.10.exe` | Windows x64 ポータブル版 |
| `screenshots.zip` | 販売画像8枚 |
| `tests.zip` | テスト記録と集計結果 |
| `SHA256SUMS.txt` | 上記4ファイルの照合値 |

### 未完了事項と理由

- Linux環境のため、Windows実機での動作は未確認。Wineがないためローカルのelectron-builder 26.18.0で内蔵のUninstallerReaderを使用した。両EXEとも未署名。
- WebKitの取得がHTTP 403で拒否され、iPhone相当の表示・性能テストは未実施。
- [GitHub Actions](https://github.com/matsu-shira/monster-circuit/actions) で対象コミットの実行結果を確認できず、Pagesへの通信も制限された。公開版の更新は未確認。
- Steam App ID未取得のため、実際のSteamクラウドには接続していない。
- [権利台帳](ASSET_RIGHTS.csv) の画像106点・音楽8点が最終確認待ち。[クレジットと権利確認事項](CREDITS.md) も参照。

### 次工程への提案

1. Windows実機でインストール、両形式の起動・終了、二重起動防止、オフライン保存、復元と再起動、アンインストールを検証する。
2. WebKitテストとCIの結果を確認し、公開先のビルド識別子を対象コミットと照合する。検証済みの配布物とテスト記録の長期保管先を決める。
3. 素材の商用利用権、第三者ライセンス表示、SteamのAI利用申告を確認する。
4. App ID取得後に複数PCで同期・競合・復元を検証し、ストア審査に備える。

## 2026-12-16 改修基準の照合
dev/random-events の bef2b99 から local/beta1410-review を作成。docs/project-status の管理文書を作業ルートに継承。Chromiumで通常・ハード各50勝と途中再開、クラウド保存・Steamのモックを確認。実機は未検証。外部PCと一括指示の原文は未確認。次に試聴用の仮音源を追加。GitHub反映は承認待ち。

## 2026-12-16 開発用仮音源
dev/random-events の bef2b99 基準、local/beta1410-review の index.html に試聴専用のPCM合成を追加。外部サンプル不使用。利用方法は PROJECT_STATUS.md を参照。正式MP3不足は引き続き検査対象。
Chromiumで tests/temporary-audio.cjs のタイトル再生、全50戦の経路、消音に合格。既存smokeのPCと、WebKit部分を一時的にChromiumへ置換したモバイル相当試験で160技・保存再読込・イベント発見・階層遷移を確認。NodeのPRACTICAL、STRATEGIC、STRATEGIC_ONLY、TRACE有効、501～750の通常・ハード各250回で変更前後のJSONがバイト一致。実機、WebKit、正式音源の試聴は未実施。外部差分と一括指示全文の確認後に次工程を決定。承認までローカル保存。

## 2026-12-16 開発専用ブランチへの記録
dev/random-events の bef2b99 を基準に、84e74d2 と e8f3ce8 を含む dev/beta1410-audio-review を作成。ルートの PROJECT_STATUS.md と CHANGELOG.md に前後比較と未完了事項を記録。配信条件と差分を確認。実機確認は未実施。次は一括指示と外部データを確認。公開・既存ブランチの更新は対象外。

## 2026-12-16 BETA v1.4.11 改名とAndroid横画面
dev/beta1410-audio-review の 716da09 から b172268 でゲーム・製品名を変更。セーブキー・アプリID維持。Androidブラウザで回転案内と横向き2列表示を実装。Chromiumの640×360、844×390、1024×600で回転と攻撃操作を検証。実機の安全領域と旧Windows版からの保存移行は次工程。成果物は同ブランチの index.html、desktop/main.cjs と tests/android.cjs。

## 2026-12-16 素材管理と開発用ゲーム出力
同ブランチの 3c7bf10。tools/README.md に開発PC向けの使い方を記載。CLIで134キーを管理し、原本を保持したまま別フォルダへ出力。Chromiumで通常・ボス画像のデコード、BGMと効果音、消音、標準復帰を確認。仮音源50戦とクラウド復旧、Steamモック、PC・モバイル相当のChromium回帰に合格。シード501～750の各250回は通常20勝・ハード4勝、比較JSON一致。WebKit未導入。正式音源と一括改修指示書の全文は未入手。次は実機・正式素材の確認。公開処理は行わない。

## 2026-12-16 BETA v1.4.12 Android試遊版
dev/beta1410-audio-review の 6cb8bdf を基準に aa6de30 で2版生成、横画面、安全領域、保存とオフライン試験を追加。共有フォルダ TOMP-1.4.12 の2 APKは v2/v3 署名済み。手順・検査値は android/ に記載。無料版のみテスト枠、実広告なし。Chromiumオフラインで通常656・ハード543の両シードとも8戦目と25戦目から再開し、14戦と50戦を完走。各250回の結果は前版とバイト一致。実機未接続。次はAndroid上での起動とOS中断復帰、音声、左右の安全領域を確認する。

## 2026-12-16 素材管理GUI
同ブランチで tools/media_gui.py を追加。既存台帳を共用し、プレビュー、試聴、差し替え、復元、出力を実装。tests/media_gui.py を仮想画面・ダミー音声で実行し合格。実スピーカーの聴感とWindows環境は未検証。次は制作PCで操作性を確認する。成果物は tools/、配布APKには管理機能と台帳を含めない。
