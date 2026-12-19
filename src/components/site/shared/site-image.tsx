import Image, { type ImageProps } from "next/image";

const OPTIMIZED_HOST = "res.cloudinary.com"; // keep in sync with next.config.ts

function canOptimize(src: ImageProps["src"]) {
  if (typeof src !== "string") return true;
  try {
    return new URL(src).hostname === OPTIMIZED_HOST;
  } catch {
    return true; // relative path served by this app
  }
}

// next/image throws on any host missing from `images.remotePatterns`, and the
// admin forms accept a pasted URL from anywhere, so one such URL would take
// the whole page down. Other hosts are served as-is instead.
export function SiteImage({ alt, ...props }: ImageProps) {
  return <Image alt={alt} unoptimized={!canOptimize(props.src)} {...props} />;
}
