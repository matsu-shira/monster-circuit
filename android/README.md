# Android 試遊版 1.4.12

Android 8.0（API 26）以上、更新済み Android System WebView を推奨。アプリIDは jp.joqmy.tomp.trial と jp.joqmy.tomp.full。横画面は左右の回転を許可。Android 11以降はシステムバー・カットアウト・ジェスチャー領域を除外し、旧版ではシステム標準のウィンドウ領域を使用する。端末や分割表示が向きを上書きする場合は縦向き時の案内が出る。

試遊APKは共有フォルダ TOMP-1.4.12 内。公開リポジトリにはバイナリ・署名鍵を含めない。[SHA-256](SHA256SUMS.txt) は今回の出力専用。端末で対象のAPKを開いてインストールするか、開発端末で次のコマンドを使う。

```sh
adb install -r TOMP-1.4.12-trial-test.apk
adb install -r TOMP-1.4.12-full-test.apk
```

アプリごとに端末内保存。別署名のAPKでは上書き更新できない。アンインストールでデータが消えるため注意。通信権限なし。広告は体験版の勝敗結果欄のみローカルのテスト表示。広告SDK、実配信、計測、課金なし。完全版に広告枠は含まない。体験版の14戦目は通常の第2ボスのまま。50戦クリア実績は与えない。

## 開発用再生成

Linux、Python 3.9以上、JDK 17以上、Android SDK Platform 35 と Build Tools 35.0.0 を使用。今回の環境ではJava 21とECJ 3.39.0を使用した。ECJを使う場合は環境変数 ECJ にjarの絶対パスを設定。既定では javac を使う。署名鍵は DEBUG_KEY またはホーム直下 .tomp-debug.jks に生成する。テスト専用の既知パスワードであり、製品には使用しない。出力先は毎回新しいディレクトリを指定する。

```sh
export BUILD_TOOLS="$ANDROID_HOME/build-tools/35.0.0"
export ANDROID_JAR="$ANDROID_HOME/platforms/android-35/android.jar"
python3 android/build.py ../test-build
```

素材管理ツールから生成した同一バージョンを使う場合は --game ../tomp-preview を追加する。--web-only ではSDKなしで trial と full のWeb部分を生成できる。

## 再開と検証

各操作後に安定状態を保存する。バックグラウンド移行時にも保存し、処理中は直前の確定状態を維持する。プロセス終了後は同じ難易度で「続きから」を選ぶ。演出の途中フレームは復元しない。

Chromium、Playwrightと tests/balance.cjs の勝利リプレイJSONを用意し、次を通常・ハード両方で実行する。ネットワークをオフラインにし、同梱ファイルだけで応答する。

```sh
GAME_DIR=../test-build EDITION=trial DIFFICULTY=normal node tests/full-run.cjs normal.json
GAME_DIR=../test-build EDITION=full DIFFICULTY=normal node tests/full-run.cjs normal.json
```

実機では機内モードで初回起動、左右のノッチ、BGM、設定、端末ホームへの移動と復帰、バックグラウンドでのプロセス終了後の再開、各版の終了画面を確認する。今回の自動試験はAndroid OS上の試験を含まない。
