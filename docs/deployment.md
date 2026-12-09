# Deployment

本番環境は Vercel で運用します。

## Production URL

```txt
https://yoru-mushi-index.vercel.app
```

## Vercel Project

Root Directory:

```txt
apps/web
```

Build settings:

```txt
Framework: Next.js
Install Command: pnpm install --frozen-lockfile
Build Command: pnpm build
Output Directory: empty
```

`apps/web/vercel.json` でも framework / install / build を固定しています。

## Domains

Vercel Domains の最終形:

```txt
yoru-mushi-index.vercel.app Production
```

## Environment Variables

Production / Preview に設定します。

```txt
NEXT_PUBLIC_SITE_URL=https://yoru-mushi-index.vercel.app
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

`NEXT_PUBLIC_SITE_URL` は canonical URL、OG URL、robots.txt、sitemap.xml、共有 URL に使います。
`NEXT_PUBLIC_GA_MEASUREMENT_ID` は Google Analytics の測定 ID です。未設定の場合、Google Analytics タグは出力されません。

## Google Analytics

Google Analytics は GA4 の Web stream を使います。

Stream URL:

```txt
https://yoru-mushi-index.vercel.app/
```

タグ反映確認:

```bash
curl -sS https://yoru-mushi-index.vercel.app/ | rg "googletagmanager|G-"
```

Google Analytics 側の検出には数分から数十分かかることがあります。

## Production Smoke

```bash
curl -I https://yoru-mushi-index.vercel.app/
curl -I https://yoru-mushi-index.vercel.app/scoring
curl -I https://yoru-mushi-index.vercel.app/robots.txt
curl -I https://yoru-mushi-index.vercel.app/sitemap.xml
curl -I https://yoru-mushi-index.vercel.app/area/tokyo-tama-20km-01
```

確認観点:

- `https://yoru-mushi-index.vercel.app/` が 200 を返す
- canonical / OG / sitemap / robots が `https://yoru-mushi-index.vercel.app` を指す
- サイトマップは正規URLの一覧とし、ビルド日時を一律の更新日時として配信しない
- 公開APIはデータ取得用とし、検索結果には地域ページを表示するためJSONに `X-Robots-Tag: noindex` を付ける
- API レスポンスに `latitude` / `longitude` が含まれない
- Google Analytics タグが出力される
