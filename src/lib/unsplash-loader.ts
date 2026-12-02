type LoaderArgs = { src: string; width: number; quality?: number };

/**
 * next/image loader for Unsplash's imgix CDN. Lets `<Image>` emit a proper
 * responsive `srcset` even though the site is a static export.
 */
export default function unsplashLoader({ src, width, quality }: LoaderArgs) {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 70));
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  return url.toString();
}
