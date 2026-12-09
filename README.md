<h1 align="center">
  <a href="https://yoru-mushi-index.vercel.app/"><img src="docs/assets/banner.webp" alt="夜虫指数" width="1152"></a>
</h1>

<p align="center">
  <strong>今夜、虫が飛びやすいのは何時ごろ？</strong><br>
  気象予報と月明かり、地域ごとの季節の違いから、夜の昆虫観察に向く時間を予報します。<br>
  <sub>全国47都道府県・112エリア　｜　19時〜翌0時（日本時間）　｜　今夜から7日分</sub>
</p>

<p align="center">
  <a href="https://yoru-mushi-index.vercel.app/"><strong>エリアを選ぶ</strong></a> ·
  <a href="#予報の見方">予報の見方</a> ·
  <a href="#公開api">公開API</a> ·
  <a href="#ローカルで起動">ローカルで起動</a> ·
  <a href="#開発資料">開発資料</a>
</p>

<p align="center">
  <a href="docs/assets/areas.webp"><img src="docs/assets/areas.webp" alt="エリア選択。地方を選び、地域名を手がかりにエリアを探す" width="32%"></a>
  <a href="docs/assets/tonight.webp"><img src="docs/assets/tonight.webp" alt="今夜の夜虫指数は72点。23時台の気温や弱い風など、指数に影響した条件が並ぶ" width="32%"></a>
  <a href="docs/assets/hourly.webp"><img src="docs/assets/hourly.webp" alt="19時台から順に63、63、63、69、72点。下に蛾、甲虫、水辺の羽虫の分類別スコア" width="32%"></a>
</p>

## 予報の見方

1. **エリアを選ぶ。** [全国の一覧](https://yoru-mushi-index.vercel.app/)で地方を選び、都道府県ごとに並ぶエリアを開きます。「近くのエリア」から周辺の地域の予報にも移れます。
2. **出かける時間を決める。** 「時間帯ごとの指数」で、19時から翌0時までを1時間ずつ比べます。上の画面は[沖縄県やんばるエリア](https://yoru-mushi-index.vercel.app/area/okinawa-north-20km-01)の予報例です。19〜21時台は63点、22時台は69点、23時台は72点。最も高い **23時台の72点** が「今夜の夜虫指数」です。
3. **点数の理由を確かめる。** 「指数に影響した条件」には、風の弱さや雨の影響などが並びます。「分類別」では同じ時間帯の条件を、蛾・甲虫・水辺の羽虫に分けて確認できます。
4. **別の夜と比べる。** 「7日分の指数を見る」を押し、カードを横にスクロールします。各夜の最高点とその時間帯、気温・湿度・風速を見比べられます。

[![週間予報の例。今夜は72点、明日は49点。3日目は22時台と23時台が56点で同点](docs/assets/week.webp)](https://yoru-mushi-index.vercel.app/area/okinawa-north-20km-01#weekly-forecast)

一緒に観察する人には、エリア名のそばにある「共有」から今夜の予報とリンクを送れます。「画像で共有」では、日付や指数、理由を載せたカードを作れます。画像の共有に対応していないブラウザでは PNG をダウンロードします。

## 指数の意味

夜虫指数は、観察条件の良さを **0〜100点** で表します。72点なら「高い」という目安です。虫に出会う確率や、見られる個体数は予測していません。

|  0〜29点   | 30〜49点 | 50〜69点 | 70〜84点 | 85〜100点  |
| :--------: | :------: | :------: | :------: | :--------: |
| とても低い |   低い   |   普通   |   高い   | とても高い |

- **最高点が同じ時間帯が複数あるとき**は、上の週間予報の3日目のように「22時台・23時台」とまとめて表示します。気象条件と分類別スコアには、最初の時間帯を使います。
- **気象データが欠けたとき**は、計算できた時間帯だけを比べます。どの時間帯も計算できなければ、週間予報には「データなし」と表示します。最高点が0点の場合は、計算できた範囲に観察に向く時間帯がなかったことを表します。
- **対象はエリア全体の目安です。** 各エリアの代表地域をもとに計算するため、山間部や離島などでは現地の条件と異なることがあります。画面や公開APIには、代表座標、具体的な観察地点や採集地、希少種の出現場所を掲載しません。[地点情報ポリシー](https://yoru-mushi-index.vercel.app/policy)

### 何が点数に影響するか

| データ                 | 指数への反映                                                                                           |
| :--------------------- | :----------------------------------------------------------------------------------------------------- |
| 気象予報（Open-Meteo） | 気温、湿度、風速、突風、降水量を使います。観察中に降る雨と、観察前の24時間に降った雨は分けて扱います。 |
| 月明かり（SunCalc）    | 月の照明割合と高度に雲量を組み合わせ、灯火に集まる虫の見つけやすさを補正します。                       |
| 季節と環境             | 気象庁のアメダス平年値（1991〜2020年）から求めた地域ごとの月平均気温と、広域の生息環境を反映します。   |

現在の計算ルールは `heuristic-v0.2` です。配点は暫定で、観察記録を使った精度検証はこれからです。

[夜に虫が飛びやすい条件](https://yoru-mushi-index.vercel.app/conditions)・[指数の計算方法](https://yoru-mushi-index.vercel.app/scoring)・[予報の出典](https://yoru-mushi-index.vercel.app/data-sources)

## 公開API

[エリアを検索](https://yoru-mushi-index.vercel.app/api/areas?q=奥多摩)して、結果の `areas[].id` を予報の `areaId` に指定します。以下は東京都 多摩エリアの例です。

```sh
base=https://yoru-mushi-index.vercel.app
curl -G "$base/api/areas" --data-urlencode 'q=奥多摩'
curl "$base/api/forecast?areaId=tokyo-tama-20km-01"
curl "$base/api/forecast/week?areaId=tokyo-tama-20km-01"
```

日付を省略すると日本時間の今日が起点です。特定の日から調べるには、予報の URL に `&date=YYYY-MM-DD` を追加します。

[1日分のJSON](https://yoru-mushi-index.vercel.app/api/forecast?areaId=tokyo-tama-20km-01)では `score` がその夜の最高点、`hourly` が時間帯ごとの内訳です。[7日分のJSON](https://yoru-mushi-index.vercel.app/api/forecast/week?areaId=tokyo-tama-20km-01)では `forecasts` の各日に同じ項目が入ります。

| 各日の `status` | 計算できた時間帯 | 読み方                                        |
| :-------------- | :--------------- | :-------------------------------------------- |
| `available`     | 5つすべて        | 全時間帯を比較できます。                      |
| `partial`       | 1〜4つ           | `hourly` に含まれる時間帯だけを比較できます。 |
| `unavailable`   | なし             | `score` は `null`、`hourly` は空配列です。    |

項目の定義や HTTP ステータスは [API仕様](docs/api-design.md) にまとめています。指数データを利用する際は、[公開データの利用について](https://yoru-mushi-index.vercel.app/data-sources#data-usage)に沿って出典を明記してください。

## ローカルで起動

CI と同じ Node.js 22 と、[package.json](package.json) で指定した pnpm を使います。データベースや API キーの準備は不要です。予報の取得には Open-Meteo への接続が必要です。

```sh
git clone https://github.com/ryunosuke0922/yoru-mushi-index.git
cd yoru-mushi-index
pnpm install --frozen-lockfile
pnpm dev
```

[http://localhost:3000](http://localhost:3000) を開き、エリアを選びます。[多摩エリアの予報](http://localhost:3000/area/tokyo-tama-20km-01)から直接試すこともできます。

環境変数は任意です。[.env.example](.env.example) を参考に、共有リンクや canonical URL の基点を変える場合は `NEXT_PUBLIC_SITE_URL`、Google Analytics を有効にする場合は `NEXT_PUBLIC_GA_MEASUREMENT_ID` を設定します。

### テストとビルド

`pnpm test` で Vitest のテストを実行できます。`pnpm check` または `make check` で、整形チェック・型チェック・Lint・テスト・本番ビルドを順に実行します。[GitHub Actions](.github/workflows/ci.yml) では、プルリクエストと `main` への push 時に依存関係の監査も行います。

## 開発資料

Next.js App Router と TypeScript を使った pnpm ワークスペースです。画面と公開APIは同じ[予報生成処理](apps/web/app/lib/forecast.ts)を使います。週間予報では、直近24時間の雨量と最後の1時間の降水量・突風を計算するため、初日の前日から最終日の翌日までの気象データを一度に取得し、1時間キャッシュします。

| 実装                                 | 役割                                             | 関連資料                                                      |
| :----------------------------------- | :----------------------------------------------- | :------------------------------------------------------------ |
| [apps/web](apps/web)                 | エリア選択、予報画面、共有、API                  | [画面一覧](docs/screens.md)・[全体構成](docs/architecture.md) |
| [packages/area](packages/area)       | エリア検索、近隣候補、公開項目の選別             | [地点情報の扱い](docs/location-policy.md)                     |
| [packages/weather](packages/weather) | 気象予報の取得、欠測の判定、直近24時間の雨量集計 | [気象データと時間区間](docs/data-sources.md)                  |
| [packages/astro](packages/astro)     | 月の照明割合、月相、高度の計算                   | [月の条件](docs/data-sources.md#moon)                         |
| [packages/core](packages/core)       | 総合・分類別スコア、季節補正、判定理由           | [配点と計算例](docs/scoring.md)                               |

- **指数を検証する**　[研究から分かることと限界](docs/research-evidence.md)・[観察記録を使った検証計画](docs/observation-calibration.md)・[未解決の論点](docs/open-questions.md)
- **開発に参加する**　[開発手順](docs/development.md)・[ガイドライン](docs/guidelines/README.md)・[設計の決定記録](docs/decision-log/README.md)
- **公開する**　[Vercelの設定](docs/deployment.md)・[リリース前の確認](docs/release-checklist.md)
