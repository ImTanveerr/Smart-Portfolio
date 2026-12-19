import { getMedia } from "@/lib/content/case-study";

// An image or video from Markdown, with its text shown as a caption.
export function MarkdownMedia({ src, caption }: { src: string; caption?: string }) {
  const media = getMedia(src);
  const frame = "m-0 w-full rounded-xl border border-border";

  return (
    <span className="my-8 block space-y-3">
      {media.kind === "youtube" && (
        <iframe
          src={media.src}
          title={caption || "Video"}
          loading="lazy"
          allow="encrypted-media; picture-in-picture; fullscreen"
          className={`${frame} aspect-video`}
        />
      )}
      {media.kind === "video" && (
        <video src={media.src} controls preload="metadata" playsInline className={frame} />
      )}
      {media.kind === "image" && (
        // The size isn't known from Markdown, which next/image would need.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={media.src} alt={caption ?? ""} loading="lazy" className={frame} />
      )}
      {caption && (
        <span
          aria-hidden={media.kind === "image"}
          className="block text-base text-muted-foreground"
        >
          {caption}
        </span>
      )}
    </span>
  );
}
