import type { Metadata } from "next";
import Link from "next/link";
import { Appear } from "@/components/motion/appear";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg items-center justify-center px-6 text-center">
      <Appear className="flex flex-col items-center gap-6">
        <div className="space-y-2">
          <h1 className="font-heading text-3xl font-bold tracking-tight">Page not found</h1>
          <p className="text-muted-foreground">The link may be old, or the page may have moved.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button nativeButton={false} render={<Link href="/" />}>
            Home
          </Button>
          <Button variant="outline" nativeButton={false} render={<Link href="/projects" />}>
            Projects
          </Button>
        </div>
      </Appear>
    </main>
  );
}
