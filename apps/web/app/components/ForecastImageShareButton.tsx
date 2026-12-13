"use client";

import { Button } from "@astryxdesign/core/Button";
import { useState } from "react";
import type { ScoreReason } from "@yoru-mushi-index/core";
import { colors } from "../lib/designTokens";
import { formatNightDate } from "../lib/format";

type ForecastImageShareButtonProps = {
  areaName: string;
  timeSummary: string;
  shareText: string;
  date: string;
  label: string;
  partial?: boolean;
  reasons: ScoreReason[];
  score: number;
  url: string;
};
type ForecastImageInput = Omit<
  ForecastImageShareButtonProps,
  "url" | "shareText"
>;

const imageSize = {
  width: 1200,
  height: 630,
};
const layout = {
  leftX: 96,
  rightX: 724,
  dividerX: 668,
};

export function ForecastImageShareButton({
  areaName,
  timeSummary,
  date,
  label,
  partial = false,
  reasons,
  score,
  url,
  shareText,
}: ForecastImageShareButtonProps) {
  const [status, setStatus] = useState<"idle" | "done" | "failed">("idle");

  async function handleClick() {
    try {
      const blob = await createForecastImage({
        areaName,
        timeSummary,
        date,
        label,
        partial,
        reasons,
        score,
      });
      const file = new File([blob], `yoru-mushi-index-${date}.png`, {
        type: "image/png",
      });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          text: `${shareText}\n${url}`,
          title: "夜虫指数",
        });
      } else {
        downloadBlob(blob, file.name);
      }

      setStatus("done");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        // The user closed the share sheet; nothing failed.
        return;
      }

      console.warn("Forecast image share failed.", error);
      setStatus("failed");
    }

    window.setTimeout(() => setStatus("idle"), 1800);
  }

  return (
    <Button
      label={
        status === "done"
          ? "画像を作成済み"
          : status === "failed"
            ? "共有できません"
            : "画像で共有"
      }
      onClick={handleClick}
    />
  );
}

export async function createForecastImage({
  areaName,
  timeSummary,
  date,
  label,
  partial,
  reasons,
  score,
}: ForecastImageInput) {
  const canvas = document.createElement("canvas");
  canvas.width = imageSize.width;
  canvas.height = imageSize.height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas is not supported.");
  }

  context.fillStyle = colors.background;
  context.fillRect(0, 0, imageSize.width, imageSize.height);
  roundRect(context, 48, 48, 1104, 534, 32);
  context.fillStyle = colors.surface;
  context.fill();
  context.strokeStyle = colors.border;
  context.lineWidth = 2;
  context.stroke();

  context.fillStyle = colors.accent;
  context.font = font(800, 24);
  context.fillText("AREA", layout.leftX, 118);

  context.fillStyle = colors.text;
  context.font = font(800, 40);
  context.fillText(areaName, layout.leftX, 168);

  pill(context, label, 502, 92, 116, 42);

  context.fillStyle = colors.green;
  context.font = font(800, 154);
  const scoreText = String(score);
  context.fillText(scoreText, layout.leftX, 342);

  context.fillStyle = colors.muted;
  context.font = font(800, 28);
  context.fillText("/ 100", scoreText.length >= 3 ? 500 : 390, 322);

  metaChip(context, "日付", formatNightDate(date), layout.leftX, 368, 306);

  context.fillStyle = colors.text;
  context.font = font(600, 22);
  drawWrappedText(
    context,
    timeSummary,
    layout.leftX,
    448,
    layout.dividerX - layout.leftX - 32,
    30,
  );

  context.fillStyle = colors.muted;
  context.font = font(500, 18);
  context.fillText(
    partial
      ? "一部時間帯のデータのみ・精度検証前の参考指数"
      : "精度検証前の参考指数",
    layout.leftX,
    532,
  );

  context.strokeStyle = colors.border;
  context.beginPath();
  context.moveTo(layout.dividerX, 96);
  context.lineTo(layout.dividerX, 520);
  context.stroke();

  context.fillStyle = colors.accent;
  context.font = font(800, 24);
  context.fillText("REASON", layout.rightX, 118);

  context.fillStyle = colors.text;
  context.font = font(800, 28);
  reasons.slice(0, 5).forEach((reason, index) => {
    const y = 166 + index * 54;
    const reasonColor =
      reason.tone === "negative" ? colors.negative : colors.green;
    context.fillStyle = reasonColor;
    context.beginPath();
    context.arc(layout.rightX + 8, y - 8, 4, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = reasonColor;
    drawWrappedText(context, reason.text, layout.rightX + 28, y, 330, 30);
  });

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((value) => {
      if (value) {
        resolve(value);
      } else {
        reject(new Error("Image generation failed."));
      }
    }, "image/png");
  });

  return blob;
}

function font(weight: number, size: number) {
  return `${weight} ${size}px "Hiragino Sans", "Yu Gothic", Arial, sans-serif`;
}

function pill(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  roundRect(context, x, y, width, height, height / 2);
  context.fillStyle = colors.surfaceSoft;
  context.fill();
  context.fillStyle = colors.green;
  context.font = font(800, 18);
  context.textAlign = "center";
  context.fillText(text, x + width / 2, y + 27);
  context.textAlign = "start";
}

function metaChip(
  context: CanvasRenderingContext2D,
  key: string,
  value: string,
  x: number,
  y: number,
  width: number,
) {
  roundRect(context, x, y, width, 42, 21);
  context.fillStyle = colors.surfaceSoft;
  context.fill();
  context.fillStyle = colors.muted;
  context.font = font(800, 18);
  context.fillText(key, x + 18, y + 27);
  const keyWidth = context.measureText(key).width;
  context.fillStyle = colors.text;
  context.font = font(800, 22);
  context.fillText(
    value,
    x + 18 + keyWidth + 16,
    y + 28,
    width - keyWidth - 52,
  );
}

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  let line = "";
  let offsetY = 0;

  // Keep forecast intervals and hour labels together across line breaks.
  for (const [token] of text.matchAll(/\d{2}:\d{2}-\d{2}:\d{2}|\d+時台|./gu)) {
    const candidate = line + token;
    if (context.measureText(candidate).width > maxWidth && line) {
      context.fillText(line, x, y + offsetY);
      line = token;
      offsetY += lineHeight;
    } else {
      line = candidate;
    }
  }

  context.fillText(line, x, y + offsetY);
}

function roundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
