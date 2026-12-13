# No.003 ｜ β1.4.10 検証記録

2026-12-13 ｜ JOQMY ｜ Linux、Chromium、Node.js 24、Playwright 1.51.1、jsdom 26.1.0

## 戦略型の集計

各難易度のシード1～10,000を1回ずつ使用。分母は開始した10,000回。各JSONの winRate はその階に到達した挑戦内の条件付き勝率なので区別する。

| 難易度 | 49階到達 | 49階突破 | 50階クリア | 通常の敗北 | 追加試練の敗北 | 打ち切り |
|---|---:|---:|---:|---:|---:|---:|
| [スタンダード](normal.json) | 3,743 | 2,902（29.02%） | 847（8.47%） | 9,142 | 11 | 0 |
| [ハード](hard.json) | 1,421 | 1,029（10.29%） | 150（1.50%） | 9,841 | 9 | 0 |

入力方策は damage、PRACTICAL・STRATEGICを有効化、ROAD_TUNINGは0。両方とも50階クリア数、階別敗北数、試練敗北数の合計が10,000。49階突破の目標30%・10%との差は順に−0.98、＋0.29ポイント。人間のプレイヤーの勝率を保証しない。

## 本体との整合性

- β1.4.10の `index.html` と `relics.js` をそのまま読み込む。従来の検証側はスタンダードを内部値 normal で実行しており、50階の敵能力に本体では適用されない0.9倍補正を掛けていた。本体の選択値 standard に合わせた。ゲーム本体は無変更。
- 描画を省いたとき攻撃演出の粒子用乱数が抜ける問題を修正。高速側でも粒子数に応じて同数の乱数を消費する。演出変更時は再照合する。シミュレーションでは保存や戦績の書き込み、待機、描画を省くため、これらは独立したブラウザテストで確認した。
- 各難易度のシード501～750でChromium版とNode版を比較。戦略型単独、さらにランダム型を含むCI設定でも集計と記録した操作列が一致した。追加の比較試行は上の分母に含めない。

## 画面操作での通しプレイ

交換・イベントを含む成功経路を確認するため、上記の比較用シードのうち条件を満たす最初のクリア例を再生した。これら2走は無作為抽出による勝率測定ではない。

- [スタンダード](continuous-normal.json) はシード656。11階で交換、イベント選択5回。
- [ハード](continuous-hard.json) はシード543。19・20階で交換、イベント選択3回。
- テストは乱数を固定してゲーム内の「高速」を選択し、1階から画面ボタン・選択欄・詳細欄を操作した。階層や能力、保存値をテストから書き換えていない。階段演出はゲームのスキップボタンを使った。
- 25階でページを再読込し、難易度を選び直して「続きから」で再開。戦闘状態、チーム、相手、遺物、戦績を照合した。乱数列だけはテスト側が再接続した。セーブ自体が将来の乱数列まで保存するという意味ではない。
- 両方で1～50階すべての戦闘入力と7・14・21・28・35・42・49・50階のボス記録を確認。再読込後も50勝、最高50階、制覇1回。実機のプロセス終了やSteam同期のテストは含まない。

## 再実行

依存関係とサーバーの起動は [CI定義](../../.github/workflows/simulator-parity.yml) を参照。リポジトリ直下で、別端末に `python -m http.server 8000 --bind 127.0.0.1` を起動後に実行する。

```sh
set -e
export PRACTICAL=1 STRATEGIC=1 ROAD_TUNING=0
for d in normal hard; do
  export DIFFICULTY=$d
  STRATEGIC_ONLY=1 RUNS=10000 SEED_START=1 REPORT="/tmp/$d.json" node tests/balance.cjs
  TRACE=1 RUNS=250 SEED_START=501 REPORT="/tmp/$d-browser.json" node tests/balance.cjs
  TRACE=1 RUNS=250 SEED_START=501 ENGINE=node REPORT="/tmp/$d-node.json" node tests/balance.cjs
  cmp "/tmp/$d-browser.json" "/tmp/$d-node.json"
  node tests/full-run.cjs "/tmp/$d-browser.json"
done
node tests/cloud-save.cjs
node tests/cloud-renderer.cjs
```

[クラウド回帰ログ](cloud.log) ／ [Windows両形式の内部検査](windows-files.txt) ／ [実機用チェック表](Windows-JA.pdf) ／ [保管手順](ARCHIVE_JA.md)

WebKitは配布元のHTTP 403により未実行。GitHub Actionsの実行一覧は取得結果が空で、CI合格の判定は保留。Windowsの起動・音・アンインストール、実際のSteamクラウド接続は未検証。
