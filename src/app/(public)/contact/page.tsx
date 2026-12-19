import type { Metadata } from "next";
import { ContactForm } from "@/components/site/contact-form";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact" },
  description: "Get in touch about a role, a contract or a project.",
};

export const revalidate = 3600;

export default function ContactPage() {
  return (
    <div className="max-w-2xl space-y-8">
      <Reveal>
        <div className="space-y-2">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">Get in touch</h1>
          <p className="text-lg text-muted-foreground">
            Hiring, or have something you want built? Send me the details and I&apos;ll reply within
            a day or two.
          </p>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <ContactForm />
      </Reveal>
    </div>
  );
}
