import { Button } from "@astryxdesign/core/Button";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import type { Metadata } from "next";
import {
  areaForecastScope,
  findAreaById,
  findNearbyAreas,
} from "@yoru-mushi-index/area";
import {
  ForecastDashboard,
  WeeklyForecastList,
} from "../../components/ForecastDashboard";
import { ForecastImageShareButton } from "../../components/ForecastImageShareButton";
import { ForecastShareButton } from "../../components/ForecastShareButton";
import { PageIntro, PageScaffold } from "../../components/PageScaffold";
import { buildWeeklyForecast } from "../../lib/forecast";
import { todayKey } from "../../lib/format";
import {
  forecastSummary,
  forecastTiming,
  nightGuide,
} from "../../lib/forecastPresentation";
import {
  areaForecastTitle,
  areaForecastDescription,
} from "../../lib/areaPresentation";
import {
  absoluteUrl,
  createBreadcrumbJsonLd,
  createPageMetadata,
  jsonLd,
  siteConfig,
} from "../../lib/seo";

type AreaPageProps = {
  params: Promise<{
    areaId: string;
  }>;
};

export async function generateMetadata({
  params,
}: AreaPageProps): Promise<Metadata> {
  const { areaId } = await params;
  const area = findAreaById(areaId);

  if (!area) {
    return createPageMetadata({
      title: "エリアが見つかりません",
      description: "指定されたエリアは夜虫指数に対応していません。",
      path: `/area/${areaId}`,
      robots: {
        index: false,
        follow: false,
      },
    });
  }

  return createPageMetadata({
    title: areaForecastTitle(area),
    description: areaForecastDescription(area),
    path: `/area/${area.id}`,
  });
}

export default async function AreaPage({ params }: AreaPageProps) {
  const { areaId } = await params;
  const area = findAreaById(areaId);

  if (!area) {
    notFound();
  }

  await connection();
  const today = todayKey();
  const forecasts = await buildWeeklyForecast(areaId, today);
  const current = forecasts[0];
  const nearbyAreas = findNearbyAreas(area.id);

  if (!current) {
    notFound();
  }

  const shareUrl = absoluteUrl(`/area/${area.id}`);
  const weekApiPath = `/api/forecast/week?${new URLSearchParams({ areaId: area.id, date: today })}`;
  const timing = forecastTiming(current);
  const summary = forecastSummary(current, timing.summary);
  const hours = forecasts.flatMap((forecast) => forecast.hourly);
  const firstHour = hours[0];
  const lastHour = hours.at(-1);
  let shareButtons = null;
  if (current.score !== null && current.label !== null) {
    const shareText = [
      `${current.area.name}の夜虫指数は ${current.score} / 100（${current.label}）です。`,
      timing.summary,
      current.status === "partial"
        ? "取得できた時間帯のみを使った、精度検証前の参考指数です。"
        : "精度検証前の参考指数です。",
    ].join("\n");
    shareButtons = (
      <>
        <ForecastShareButton
          text={shareText}
          title={`${current.area.name}の夜虫指数は ${current.score}`}
          url={shareUrl}
        />
        <ForecastImageShareButton
          areaName={current.area.name}
          timeSummary={timing.summary}
          shareText={shareText}
          date={current.date}
          label={current.label}
          partial={current.status === "partial"}
          reasons={current.reasons}
          score={current.score}
          url={shareUrl}
        />
      </>
    );
  }
  const guide = nightGuide(current);

  const pageJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: `${area.name}の夜虫指数`,
        url: absoluteUrl(`/area/${area.id}`),
        description: summary,
        inLanguage: "ja",
        mainEntity:
          firstHour && lastHour
            ? {
                "@type": "Dataset",
                name: `${area.name}の夜虫指数`,
                description: `${area.name}を対象に、Open-Meteo の気象予報、SunCalc の月条件、季節と広域環境の補正から、夜間昆虫が飛翔しやすい条件を日別に推定した指数データです。具体的な観察地点、街灯、採集地、生息地、内部計算用の代表座標は含みません。`,
                creator: {
                  "@type": "Person",
                  name: siteConfig.authorName,
                  sameAs: [siteConfig.xUrl, siteConfig.githubUrl],
                },
                url: shareUrl,
                license: absoluteUrl("/data-sources#data-usage"),
                temporalCoverage: `${firstHour.time}:00+09:00/${lastHour.intervalEnd}:00+09:00`,
                measurementTechnique: absoluteUrl("/scoring"),
                distribution: {
                  "@type": "DataDownload",
                  encodingFormat: "application/json",
                  contentUrl: absoluteUrl(weekApiPath),
                },
                variableMeasured: [
                  "夜虫指数（0〜100点）",
                  "気温",
                  "湿度",
                  "風速",
                  "降水量",
                  "雲量",
                  "月の照明割合",
                  "月相",
                ],
                spatialCoverage: {
                  "@type": "Place",
                  name: area.name,
                },
              }
            : undefined,
      },
      createBreadcrumbJsonLd([
        { name: siteConfig.name, path: "/" },
        { name: area.name, path: `/area/${area.id}` },
      ]),
    ],
  };

  return (
    <PageScaffold forecast={current}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(pageJsonLd) }}
      />
      <PageIntro
        action={
          <div className="page-intro-actions">
            {shareButtons}
            <Button href="/" label="エリアを選ぶ" variant="primary" />
          </div>
        }
        title={area.name}
      >
        <p className="area-aliases">{area.aliases.slice(0, 4).join(" / ")}</p>
        <p className="page-intro-note">{areaForecastScope(area)}</p>
        <p className="page-intro-description">{summary}</p>
        <p className="page-intro-note">
          各日の夜 19:00〜翌 0:00 を 1
          時間ごとに比較します。指数は最も条件がよい時間帯の参考値です。
        </p>
        <Button href="#weekly-forecast" label="7日分の指数を見る" />
        {nearbyAreas.length > 0 ? (
          <nav className="nearby-area-nav" aria-label="近くのエリア">
            <span>近くのエリア</span>
            <div>
              {nearbyAreas.map((nearbyArea) => (
                <Link href={`/area/${nearbyArea.id}`} key={nearbyArea.id}>
                  {nearbyArea.name}
                </Link>
              ))}
            </div>
          </nav>
        ) : null}
      </PageIntro>

      <ForecastDashboard forecast={current} />
      <section className="data-section night-guide-section">
        <h2>今夜の見方</h2>
        <p>{guide}</p>
        <div className="document-link-panel">
          <Link href="/conditions">夜に虫が飛びやすい条件</Link>
          <Link href="/scoring">指数の計算方法</Link>
          <Link href="/data-sources">予報のデータ出典</Link>
        </div>
      </section>
      <WeeklyForecastList forecasts={forecasts} />
      {firstHour && <a href={weekApiPath}>この地域の週間予報をJSONで見る</a>}
    </PageScaffold>
  );
}
