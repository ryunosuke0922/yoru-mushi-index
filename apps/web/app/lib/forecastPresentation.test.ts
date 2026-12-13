import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { fetchOpenMeteoForecast } from "@yoru-mushi-index/weather";
import { buildForecast } from "./forecast";
import {
  forecastSummary,
  forecastTiming,
  nightGuide,
} from "./forecastPresentation";
import { createForecastImage } from "../components/ForecastImageShareButton";
import {
  ForecastDashboard,
  WeeklyForecastList,
} from "../components/ForecastDashboard";

vi.mock("@yoru-mushi-index/weather", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@yoru-mushi-index/weather")>()),
  fetchOpenMeteoForecast: vi.fn(),
}));

function coldWeather(missingHours: number[] = []) {
  const time = Array.from({ length: 72 }, (_, i) =>
    new Date(Date.UTC(2026, 10, 17, i)).toISOString().slice(0, 16),
  );
  return {
    hourly: {
      time,
      temperature_2m: time.map((_, i) =>
        missingHours.includes(i) ? null : -15,
      ),
      relative_humidity_2m: time.map(() => 30),
      precipitation: time.map(() => 0),
      wind_speed_10m: time.map(() => 20),
      wind_gusts_10m: time.map(() => 30),
      cloud_cover: time.map(() => 0),
    },
  };
}

describe("forecast presentation", () => {
  it.each([{ missing: [] }, { missing: [44] }])(
    "0点でも欠測と区別し、要約と週間表示で時間を勧めない (%j)",
    async ({ missing }) => {
      vi.mocked(fetchOpenMeteoForecast).mockResolvedValue(coldWeather(missing));
      const forecast = (await buildForecast(
        "tokyo-tama-20km-01",
        "2026-11-18",
      ))!;
      expect(forecast.score).toBe(0);
      expect(forecast.bestTime).toBeNull();
      expect(forecast.condition).not.toBeNull();
      expect(forecast.hourly.length).toBe(missing.length ? 4 : 5);
      const summary = forecastTiming(forecast).summary;
      expect(summary).toContain(
        missing.length ? "取得できた時間帯には" : "この夜は",
      );
      const dashboard = renderToStaticMarkup(
        createElement(ForecastDashboard, { forecast }),
      );
      const weekly = renderToStaticMarkup(
        createElement(WeeklyForecastList, { forecasts: [forecast] }),
      );
      for (const html of [dashboard, weekly]) {
        expect(html).toContain(summary);
        expect(html).not.toContain("おすすめ");
        expect(html).not.toContain("データなし");
      }
      expect(dashboard).toContain("時間帯ごとの指数");
      expect(dashboard).toContain("23:00");
    },
  );

  it.each([
    {
      scores: [8, 8, 8, 8, 8],
      value: "全時間帯で同点",
      expected: "全時間帯で同じ8点です。",
    },
    {
      scores: [8, 8],
      value: "取得できた2時間帯で同点",
      expected: "取得できた2時間帯で同じ8点です。",
    },
    {
      scores: [8],
      value: "19:00-20:00",
      expected: "取得できた時間帯は19:00-20:00（日本時間）のみです。",
    },
    {
      scores: [8, 2, 8, 3, 1],
      value: "19時台・21時台",
      expected:
        "予報時間内で最も条件がよい時間は19時台・21時台（日本時間）です。",
    },
    {
      scores: [8, 2, 3],
      value: "19:00-20:00",
      expected:
        "取得できた範囲で最も条件がよい時間は19:00-20:00（日本時間）です。",
    },
    {
      scores: [8, 2, 3, 4, 1],
      value: "19:00-20:00",
      expected: "予報時間内で最も条件がよい時間は19:00-20:00（日本時間）です。",
    },
  ])(
    "要約、詳細カード、週間カードに比較結果を表示する ($scores)",
    async ({ scores, value, expected }) => {
      const missing = [43, 44, 45, 46, 47].slice(scores.length);
      vi.mocked(fetchOpenMeteoForecast).mockResolvedValue(coldWeather(missing));
      const base = (await buildForecast("tokyo-tama-20km-01", "2026-11-18"))!;
      const forecast = {
        ...base,
        score: 8,
        bestTime: "19:00-20:00",
        hourly: base.hourly.map((hour, i) => ({ ...hour, score: scores[i]! })),
      };
      expect(forecastTiming(forecast).summary).toBe(expected);
      expect(
        renderToStaticMarkup(createElement(ForecastDashboard, { forecast })),
      ).toContain(value);
      expect(
        renderToStaticMarkup(
          createElement(WeeklyForecastList, { forecasts: [forecast] }),
        ),
      ).toContain(value);
    },
  );

  it("取得不能の夜を0点と扱わない", async () => {
    vi.mocked(fetchOpenMeteoForecast).mockResolvedValue(
      coldWeather([43, 44, 45, 46, 47]),
    );
    const forecast = (await buildForecast("tokyo-tama-20km-01", "2026-11-18"))!;
    expect(forecast.score).toBeNull();
    expect(forecastTiming(forecast).summary).toContain(
      "時間帯を比較できません",
    );
    expect(
      renderToStaticMarkup(
        createElement(WeeklyForecastList, { forecasts: [forecast] }),
      ),
    ).toContain("データなし");
  });
});

it.each([
  {
    scores: [8],
    expected: "取得できた時間帯は19:00-20:00（日本時間）のみです。",
  },
  {
    scores: [8, 2],
    expected:
      "取得できた範囲で最も条件がよい時間は19:00-20:00（日本時間）です。",
  },
])(
  "保存用の画像にも比較できた範囲を描く ($scores)",
  async ({ scores, expected }) => {
    const timing = forecastTiming({
      score: 8,
      status: "partial",
      bestTime: "19:00-20:00",
      hourly: scores.map((score, i) => ({
        score,
        time: `2026-11-26T${19 + i}:00`,
      })),
    });
    const context = {
      fillText: vi.fn<(text: string, x: number, y: number) => void>(),
      measureText: (text: string) => ({ width: text.length * 22 }),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      roundRect: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
    };
    vi.stubGlobal("document", {
      createElement: () => ({
        getContext: () => context,
        toBlob: (callback: (image: Blob) => void) => callback(new Blob()),
      }),
    });
    try {
      await createForecastImage({
        areaName: "東京都 多摩エリア",
        timeSummary: timing.summary,
        date: "2026-11-26",
        label: "とても低い",
        partial: true,
        reasons: [],
        score: 8,
      });
      const lines = context.fillText.mock.calls.map(([text]) => text);
      expect(lines.join("")).toContain(expected);
      expect(lines.some((line) => line.includes("19:00-20:00"))).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  },
);

describe("nightGuide", () => {
  const baseCondition = {
    time: "2026-06-05T20:00",
    intervalEnd: "2026-06-05T21:00",
    temperature: 20,
    humidity: 60,
    precipitation: 0,
    windSpeed: 1,
    windGust: 2,
    cloudCover: 100,
    moonIllumination: 0,
    moonPhase: 0,
    moonAltitudeDeg: -10,
    recentRainMm24h: 0,
  };
  const guideFor = (overrides: Partial<typeof baseCondition>) =>
    nightGuide({
      label: "普通",
      condition: { ...baseCondition, ...overrides },
    });

  it.each([
    [{ precipitation: 0.49 }, "雨と風の影響は大きくありません。"],
    [{ precipitation: 0.5 }, "観察時間帯の雨が減点要素です。"],
    [{ precipitation: 0.5, windSpeed: 10 }, "観察時間帯の雨が減点要素です。"],
    [{ windSpeed: 4, windGust: 7 }, "雨と風の影響は大きくありません。"],
    [{ windSpeed: 4.01 }, "風または突風が強めで"],
    [{ windGust: 7.01 }, "風または突風が強めで"],
    [{ windSpeed: 20, windGust: 30 }, "風または突風が強めで"],
  ])("雨と風の区分を説明する %j", (overrides, expected) => {
    expect(guideFor(overrides)).toContain(expected);
  });

  it.each([
    [{ temperature: 22 }, "気温は比較的高めです。"],
    [{ temperature: 21.9, humidity: 49 }, "湿度が低めで"],
    [{ temperature: 18, humidity: 50 }, "風や雨の影響も合わせて見る夜です。"],
    [{ temperature: 17.9 }, "気温が低めで"],
  ])("気温と湿度の区分を説明する %j", (overrides, expected) => {
    expect(guideFor(overrides)).toContain(expected);
  });

  it.each([
    [
      { moonIllumination: 0.25, moonAltitudeDeg: 1, cloudCover: 0 },
      "月明かりによって",
    ],
    [
      { moonIllumination: 0.5, moonAltitudeDeg: 10, cloudCover: 50 },
      "月明かりによって",
    ],
    [
      { moonIllumination: 0.24, moonAltitudeDeg: 1, cloudCover: 0 },
      "月明かりの補正は限定的です。",
    ],
    [
      { moonIllumination: 0.6, moonAltitudeDeg: 1, cloudCover: 59 },
      "月明かりの補正は限定的です。",
    ],
    [
      { moonIllumination: 1, moonAltitudeDeg: 0, cloudCover: 0 },
      "月明かりの補正は限定的です。",
    ],
  ])("月明かりの区分を説明する %j", (overrides, expected) => {
    expect(guideFor(overrides)).toContain(expected);
  });

  it("指数がない夜は判定できないと返す", () => {
    expect(nightGuide({ label: null, condition: null })).toBe(
      "必要な気象データがそろっていないため、今夜の観察条件は判定できません。",
    );
  });
});

describe("forecastSummary", () => {
  const area = { name: "東京都 多摩エリア" } as Parameters<
    typeof forecastSummary
  >[0]["area"];

  it("日付と指数を要約する", () => {
    expect(
      forecastSummary(
        { area, date: "2026-06-05", score: 72, label: "高い" },
        "要約。",
      ),
    ).toBe(
      "2026年6月5日夜の東京都 多摩エリアの夜虫指数は72点（高い）です。要約。",
    );
  });

  it("指数がない夜は算出できないと返す", () => {
    expect(
      forecastSummary(
        { area, date: "2026-06-05", score: null, label: null },
        "要約。",
      ),
    ).toBe(
      "2026年6月5日夜の東京都 多摩エリアは、必要な気象データがそろわず夜虫指数を算出できません。",
    );
  });
});
