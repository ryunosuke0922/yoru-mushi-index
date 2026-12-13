import { moonEffect, rainLevel, windLevel } from "@yoru-mushi-index/core";
import type { Forecast } from "./forecast";

type TimingForecast = Pick<Forecast, "score" | "bestTime" | "status"> & {
  hourly: Pick<Forecast["hourly"][number], "score" | "time">[];
};

export function forecastTiming({
  score,
  bestTime,
  status,
  hourly,
}: TimingForecast) {
  if (score === null) {
    return {
      label: "時間帯",
      value: "データなし",
      summary: "必要な気象データがそろわず、時間帯を比較できません。",
    };
  }
  const partial = status === "partial";
  if (score === 0) {
    return {
      label: "時間帯",
      value: "該当なし",
      summary: partial
        ? "取得できた時間帯には観察に向く時間帯がありません。"
        : "この夜は観察に向く時間帯がありません。",
    };
  }
  if (hourly.length === 1) {
    return {
      label: "取得できた時間帯",
      value: bestTime,
      summary: `取得できた時間帯は${bestTime}（日本時間）のみです。`,
    };
  }
  const highest = hourly.filter((hour) => hour.score === score);
  if (highest.length === hourly.length) {
    const scope = partial ? `取得できた${hourly.length}時間帯` : "全時間帯";
    return {
      label: "時間帯ごとの指数",
      value: `${scope}で同点`,
      summary: `${scope}で同じ${score}点です。`,
    };
  }
  const label = partial
    ? "取得できた範囲で最も条件がよい時間"
    : "予報時間内で最も条件がよい時間";
  const value =
    highest.length > 1
      ? highest.map((hour) => `${hour.time.slice(11, 13)}時台`).join("・")
      : bestTime;
  return { label, value, summary: `${label}は${value}（日本時間）です。` };
}

export function forecastSummary(
  forecast: Pick<Forecast, "area" | "date" | "score" | "label">,
  timeSummary: string,
) {
  const [year, month, day] = forecast.date.split("-");
  const night = `${year}年${Number(month)}月${Number(day)}日夜の${forecast.area.name}`;
  if (forecast.score === null) {
    return `${night}は、必要な気象データがそろわず夜虫指数を算出できません。`;
  }
  return `${night}の夜虫指数は${forecast.score}点（${forecast.label}）です。${timeSummary}`;
}

const goodConditionsGuide = "今夜は観察条件が良い寄りです。";
const guideByLabel = {
  とても高い: goodConditionsGuide,
  高い: goodConditionsGuide,
  普通: "今夜は条件がそろう時間を選ぶと見やすい見込みです。",
  低い: "今夜は条件が伸びにくく、短時間の確認向きです。",
  とても低い: "今夜は夜間飛翔が控えめになりやすい条件です。",
} satisfies Record<NonNullable<Forecast["label"]>, string>;

export function nightGuide(current: Pick<Forecast, "label" | "condition">) {
  const condition = current.condition;
  if (current.label === null || !condition) {
    return "必要な気象データがそろっていないため、今夜の観察条件は判定できません。";
  }
  const scoreGuide = guideByLabel[current.label];

  const weatherGuide =
    condition.temperature >= 22
      ? "気温は比較的高めです。好適な気温や湿度は虫の種類や時期によって異なります。"
      : condition.temperature < 18
        ? "気温が低めで、他の条件が良くても活動は抑えられやすいです。"
        : condition.humidity < 50
          ? "湿度が低めで、乾いた夜として見ます。"
          : "気温と湿度に加え、風や雨の影響も合わせて見る夜です。";

  const wind = windLevel(condition.windSpeed, condition.windGust);
  const windRainGuide =
    rainLevel(condition.precipitation) !== "dry"
      ? "観察時間帯の雨が減点要素です。"
      : wind === "breezy" || wind === "strong"
        ? "風または突風が強めで、飛翔を妨げる可能性があります。"
        : "雨と風の影響は大きくありません。";

  const moon = {
    illumination: condition.moonIllumination,
    altitudeDeg: condition.moonAltitudeDeg,
  };
  const moonGuide =
    moonEffect(moon, condition.cloudCover) !== "small"
      ? "月明かりによって、灯火に集まる虫の見つけやすさが変わる可能性があります。"
      : "月明かりの補正は限定的です。";

  return `${scoreGuide}${weatherGuide}${windRainGuide}${moonGuide}指数は広域エリアの目安で、具体的な観察地点を示すものではありません。`;
}
