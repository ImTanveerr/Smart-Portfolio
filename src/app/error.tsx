"use client";

import { useEffect } from "react";
import { Appear } from "@/components/motion/appear";
import { Button } from "@/components/ui/button";
import { siteOwner } from "@/lib/site/owner";

// Sits at the root rather than in (public) because an error boundary can't
// catch errors from the layout beside it, and that layout queries the database.
export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-screen max-w-lg items-center justify-center px-6 text-center">
      <Appear className="flex flex-col items-center gap-6">
        <div className="space-y-2">
          <h1 className="font-heading text-3xl font-bold tracking-tight">
            This page didn&apos;t load
          </h1>
          <p className="text-muted-foreground">
            Something went wrong on the server. Try again, or see my work on GitHub in the meantime.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={reset}>Try again</Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={siteOwner.githubUrl} target="_blank" rel="noopener noreferrer" />}
          >
            View GitHub
          </Button>
        </div>
      </Appear>
    </main>
  );
}
