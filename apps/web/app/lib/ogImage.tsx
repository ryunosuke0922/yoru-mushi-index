import { ImageResponse } from "next/og";
import { OgImageContent } from "./OgImageContent";
import { socialImage } from "./seo";

export const ogImageSize = {
  width: socialImage.width,
  height: socialImage.height,
};

export function createOgImageResponse() {
  return new ImageResponse(<OgImageContent />, ogImageSize);
}
