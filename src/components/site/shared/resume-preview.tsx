"use client";

import { useRef, useState, type ComponentProps, type MouseEvent } from "react";
import { Download, ExternalLink, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const RESUME_URL = "/api/resume";

// Opens the CV in a window on the page. It's a normal link underneath, so on
// phones and browsers that can't show a PDF inside a page it opens in a tab.
export function ResumePreview(props: Pick<ComponentProps<typeof Button>, "size" | "className">) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  function handleClick(event: MouseEvent) {
    const wantsNewTab = event.ctrlKey || event.metaKey || event.shiftKey;
    const canEmbed = navigator.pdfViewerEnabled && window.matchMedia("(min-width: 768px)").matches;
    if (wantsNewTab || !canEmbed) return;

    event.preventDefault();
    setOpen(true);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <Button
        {...props}
        variant="outline"
        nativeButton={false}
        render={<a href={RESUME_URL} target="_blank" rel="noopener noreferrer" />}
        onClick={handleClick}
      >
        <FileText />
        <span className="underline-grow">Preview CV</span>
      </Button>

      <dialog
        ref={dialogRef}
        aria-label="CV preview"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto h-[90dvh] w-[min(56rem,92vw)] max-w-none overflow-hidden rounded-xl border border-border bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/70 motion-safe:open:animate-in motion-safe:open:fade-in motion-safe:open:zoom-in-95"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 border-b border-border px-4 py-2">
            <p className="mr-auto font-heading font-semibold">CV</p>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<a href={RESUME_URL} target="_blank" rel="noopener noreferrer" />}
            >
              <ExternalLink />
              Open in new tab
            </Button>
            <Button size="sm" nativeButton={false} render={<a href={`${RESUME_URL}?download=1`} />}>
              <Download />
              Download
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Close preview"
              onClick={() => dialogRef.current?.close()}
            >
              <X />
            </Button>
          </div>
          {open && <iframe src={RESUME_URL} title="CV" className="w-full flex-1 bg-white" />}
        </div>
      </dialog>
    </>
  );
}
