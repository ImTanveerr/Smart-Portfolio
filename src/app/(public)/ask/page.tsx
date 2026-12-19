import { Reveal } from "@/components/motion/reveal";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { assistantEnabled } from "@/lib/site/assistant";
import { ASSISTANT_DEMO } from "@/lib/site/demos";
import { AskChat } from "@/components/site/ask-chat";

export const metadata: Metadata = {
  title: ASSISTANT_DEMO.title,
  alternates: { canonical: ASSISTANT_DEMO.href },
  description: ASSISTANT_DEMO.description,
};

export const revalidate = 3600;

export default function AskPage() {
  if (!assistantEnabled) notFound();

  return (
    <div className="max-w-2xl space-y-8">
      <Reveal className="space-y-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {ASSISTANT_DEMO.title}
        </h1>
        <p className="text-lg text-muted-foreground">
          This AI assistant answers from what&apos;s on this site. It can make mistakes, so check
          anything important on the project pages. Questions are sent to Anthropic&apos;s Claude, so
          please leave out private information.
        </p>
      </Reveal>
      <Reveal delay={0.1}>
        <AskChat />
      </Reveal>
    </div>
  );
}
