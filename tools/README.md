# 開発者用の素材管理

Python 3.9 以上、FFmpeg と ffprobe がある開発PCで、リポジトリのルートから実行する。ゲーム側への追加インストールは不要。プレイヤー向け画面に編集機能はなく、管理ツールも生成したゲームには含まれない。利用を許可された信頼できるローカル素材を使う。

## 登録から確認まで

以下は例。登録するファイル名と出典は実際のものに置き換える。

```sh
python tools/media.py list
python tools/media.py set monster.0 dragon.webp --source "自作・試験用"
python tools/media.py set boss.1 giant.png --source "自作・試験用"
python tools/media.py set bgm.battle battle.mp3 --source "自作・試験用"
python tools/media.py set sfx.element0 fire.wav --source "自作・試験用"
python tools/media.py build ../tomp-preview
python -m http.server 8080 --bind 127.0.0.1 --directory ../tomp-preview
```

http://127.0.0.1:8080/ を開く。標準の開発用ポート8000とは別のセーブ領域になる。終了は Ctrl+C。既存の出力先は上書きしない。次の確認には別の空いている名前を使う。

- 通常は monster.0～63（実装ID）、ボスは boss.1～8（形態番号）。差し替えたボスの色は原画を維持。PNG・WebP・JPG、各辺4096px以内。
- BGMは通常8キーと本体で選曲する場面別25キー。場面別指定が通常指定より優先。番号22・25・26は割り当て案のみで、ゲーム側に独立した再生経路がない。仮音源は ?soundtrack=temporary で試聴。効果音は合図13、レリック4、通知・交代等4、攻撃属性8。MP3または16bit PCM WAV、音声1ストリーム、BGMは900秒、効果音は10秒以内。
- 既定の台帳はホームの .tomp-media.json。別案件は全コマンドでサブコマンドの前に `--catalog 台帳パス` を指定。台帳には絶対パス、出典、SHA-256が入る。配布・コミットしない。
- 更新は同じキーに再度 set。登録後に素材が変わると build が停止する。確認後に再登録する。標準に戻すには `python tools/media.py reset monster.0` のように指定し、再ビルド。元のゲーム、登録元ファイル、以前の出力は残る。
- 動作試験は Playwright と Chromium が使える環境で `node tests/media.cjs` を実行する。
