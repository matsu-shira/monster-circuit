# Steam類似作品と価格の再評価

調査日 2026-12-13（UTC）｜ MONSTER CIRCUIT β1.4.10 ｜ JOQMY

## 読み方

Steam公式の日本向けストアと価格APIへの接続はHTTP 403で拒否された。価格とレビューは公開済みのSteam集計データを使用した。価格は米国向けの参考価格（USD、データの msrp 列）、好評率は全言語・全購入経路の肯定件数÷レビュー総数。いずれも過去の集計で、日本の現行税込価格、セール時の実売価格、日本語圏だけの評判は未確認。個別タイトルのリンクは照合用。

編成・属性、登塔、反復型の戦略判断のいずれかが共通する作品を選んだ。ゲーム内容は比較のための要約、右端はMONSTER CIRCUITへの提案であり、レビュー投稿者の意見として引用したものではない。

| 比較作品 | 米国価格 | 件数 | 好評率 | 比較する遊び | 本作に生かす点 |
|---|---:|---:|---:|---|---|
| [Monster Sanctuary](https://store.steampowered.com/app/814370/) | $19.99 | 12,607 | 91.2% | モンスター収集・3対3の編成と探索 | レンタルは所持が永続しないことを序盤で説明 |
| [Cassette Beasts](https://store.steampowered.com/app/1321440/) | $19.99 | 10,996 | 94.1% | 記録した怪物への変身と合体、属性反応 | 複合属性で相性がどう変わるかを表示 |
| [Slay the Spire](https://store.steampowered.com/app/646570/) | $24.99 | 217,254 | 97.5% | カードの選択と遺物で変わる登塔ルート | 選択結果を戦闘前に予測できるようにする |
| [Monster Train](https://store.steampowered.com/app/1102190/) | $24.99 | 22,908 | 95.9% | 複数階層にユニットを配置して防衛 | 控えを含む編成の役割を見せる |
| [Wildfrost](https://store.steampowered.com/app/1811990/) | $19.99 | 8,804 | 82.9% | 仲間の配置と行動カウントを読むカード戦 | 行動順と交代のコストを明示 |
| [Dicey Dungeons](https://store.steampowered.com/app/861540/) | $14.99 | 11,747 | 89.2% | ダイスを装備に割り当てて攻防を選ぶ | 最初に必要な操作を一つに絞る |
| [Into the Breach](https://store.steampowered.com/app/590380/) | $14.99 | 22,163 | 94.2% | 敵の予告行動から被害を抑えるマス目戦術 | 不利な結果の理由を振り返れるログにする |
| [Darkest Dungeon®](https://store.steampowered.com/app/262060/) | $24.99 | 161,016 | 91.7% | 隊列とストレスを管理する遠征型RPG | 敗北時に次の編成を考えられる情報を出す |
| [Peglin](https://store.steampowered.com/app/1296610/) | $19.99 | 17,577 | 83.7% | 盤面を狙う攻撃とオーブ・遺物の組み合わせ | 遺物と技の組み合わせの効果を具体的に示す |
| [Loop Hero](https://store.steampowered.com/app/1282730/) | $14.99 | 36,473 | 92.7% | 周回中に地形と装備を選び、撤退を判断 | 試練に挑む危険と報酬を並べて見せる |

## レビューをどう読むか

10作品の好評率は82.9～97.5%。米国価格の中央値は19.99ドル。同じ19.99ドルでも Wildfrost は82.9%、Cassette Beasts は94.1%。価格だけで評価差の原因は説明できない。元データは週間売上上位に入った作品が中心で、無名の新作の売上予測には使えない。

本文を補足調査したのは以下の2作品。公開CSVの先頭50件ずつを対象に、英語の単語を大文字小文字の区別なく数え、該当箇所を読んだ。各語群のいずれかを含むレビューを1件とし、語群間の重複を許す。期間の偏った少数例で、全体に占める割合や、単語の出現が否定を意味するとは解釈しない。

- **Slay the Spire**（2026-10-29～11-01）。再プレイ・熱中に関する語が6件、難しさ・挑戦・もどかしさに関する語が5件。展開の違いを楽しむ声、難しさと勝利時の達成感を併記する声があった。本作では7戦で契約が変わる意味を先に伝えると、再編成を楽しむ準備ができる。
- **Darkest Dungeon**（2026-10-25～11-01）。難しさ・挑戦・もどかしさに関する語が9件、運や乱数に関する語が4件。運への対処を評価する例と、増援がいつ終わるか分からないことへの不満があった。本作でも難易度を動かす前に、結果を判断する材料を画面に残す方がよい。

語群は英単語の replay*・addict*、hard・difficult*・challeng*・frustrat*、rng・luck・random*。残る8作品は件数と好評率での比較に限定した。

## 価格3案

| 候補 | 購入者にとっての利点 | リスクと採用条件 |
|---|---|---|
| **580円** | 未知の作品でも試しやすい | 操作が進まない不満は安くしても残る。980円と同じ売上には約1.69倍の販売本数が必要。短時間の気軽さを重視する場合の候補。 |
| **980円** | 3体編成、勝利後の交換、7戦ごとの更新という違いを説明しやすい | 第一候補。初回の選択順と相性表示を改善し、初見の人が説明なしで第1戦を始められることを確認してから再評価。 |
| **1,480円** | 複数の攻略法や図鑑収集を楽しむ層には選択肢になる | 読みやすい比較画面や敗因の説明への期待も高まる。現段階では保留。試遊後の再挑戦率、実プレイ時間、購入意向の裏付けが必要。 |

海外の価格を為替換算して国内の値付けを決めていない。国内ストアの通常価格を後日照合し、初見テスターには金額を見せる前に「どこで迷ったか」「次も遊びたいか」を聞く。その後、3案のうち1案を無作為に提示し、購入意向と理由を記録する。価格は未確定。

## 参照データ

- BechiixD / do-expensive-games-get-better-reviews、[集計CSV](https://github.com/BechiixD/do-expensive-games-get-better-reviews/blob/9b47521c93fd63e49112f9f6676b20f2c7d689e5/data/dataset.csv)、[米国価格の取得方法](https://github.com/BechiixD/do-expensive-games-get-better-reviews/blob/9b47521c93fd63e49112f9f6676b20f2c7d689e5/scripts/enrich_getitems.py)、[レビューの集計条件](https://github.com/BechiixD/do-expensive-games-get-better-reviews/blob/9b47521c93fd63e49112f9f6676b20f2c7d689e5/scripts/fetch_reviews.py)。参照コミットは2026-11-12。ゲームごとの価格取得日は不明で、一部に過去価格を補う処理がある。
- Zl-Hhhhhh / mining-from-steam、[Slay the Spireの英語レビュー](https://github.com/Zl-Hhhhhh/mining-from-steam/blob/3ed9d0e3e4532234acb75abeff369617a2f3fb38/data/steam/646570/20261102T061622052877Z/english/reviews.csv)、[Darkest Dungeonの英語レビュー](https://github.com/Zl-Hhhhhh/mining-from-steam/blob/3ed9d0e3e4532234acb75abeff369617a2f3fb38/data/steam/262060/20261102T061826299604Z/english/reviews.csv)。2026-11-02保存分。
