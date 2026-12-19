// Drafts to look at on your own computer. Each page checks
// for that itself: a check here would still send the page's text to the browser.
export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-10">
      <p className="rounded-xl border border-dashed border-[var(--accent-a)] px-5 py-3 text-base">
        Draft preview. Only visible on your computer, not on the live site.
      </p>
      {children}
    </div>
  );
}
