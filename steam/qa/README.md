# Windows版と品質確認の記録

2026-12-13 ｜ MONSTER CIRCUIT β1.4.10 ｜ JOQMY

## No.001の成果物

Windows x64実行ファイルはNo.001の完了報告に添付。開発環境の保管先は `/workspace/shared/downloads/MC-1.4.10/`。保存期間に依存し、実行ファイルはGitHubに含めていない。

- `Monster-Circuit-Setup-1.4.10.exe` はインストーラー版。
- `Monster-Circuit-Portable-1.4.10.exe` はポータブル版。
- [tests.zip](tests.zip) に当時の検証記録を保存。[SHA256SUMS.txt](SHA256SUMS.txt) はNo.001のファイル4点の照合値であり、同名の画像ZIPは旧版を指す。No.002で全4点の一致を再確認。
- どちらのEXEも未署名でWindows実機は未確認。オフライン起動確認は展開したゲームをChromiumで行ったもの。正式配布前にクリーンなWindowsでインストール、二重起動、セーブ、再起動、復元、オフライン動作、アンインストールを両形式の該当範囲で検証する。

## CIでの取得手順

[Windows desktop build](https://github.com/matsu-shira/monster-circuit/actions/workflows/windows-build.yml) で対象ブランチ・コミットの成功した実行を開き、Artifactsの `monster-circuit-windows-x64` を確認する。対象ファイルの変更または手動実行で起動する。今回の文書・CI変更だけではWindows版は生成されない。

[Game smoke tests](https://github.com/matsu-shira/monster-circuit/actions/workflows/game-tests.yml) の出力は `smoke-diagnostics`、`balance-diagnostics`（各14日）、`balance-pilot`（7日）、`performance-baseline`（30日）。期限内に対象コミットと併せて保管する。上記はワークフロー定義上の取得手順で、現時点でダウンロード可能な実行を確認したものではない。

## No.002での追加確認

- GitHubのコミット別Actions照会では本体 0ccee38、5e48eab と販売素材 7c56cd6 の実行一覧が空だった。CI成否は不明。
- 本体 5e48eab で既存のファイルテストに加えて `tests/cloud-renderer.cjs` をブラウザジョブのスモークテスト直前に組み込んだ。ローカルChromiumで[追加回帰テスト合格](cloud-renderer.log)。WebKitのダウンロードはPlaywright 1.51.1の配布先でHTTP 403となり未実施。
- [動画メタデータ](trailer.json) と全フレームのデコードを確認。実際のSteamプレイヤーやWindows環境の再生確認は残っている。
