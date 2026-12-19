import { Reveal } from "@/components/motion/reveal";
import type { Metadata } from "next";
import { AdminDemoLoader } from "@/components/demo/admin-demo-loader";
import { ADMIN_DEMO } from "@/lib/site/demos";

export const metadata: Metadata = {
  title: ADMIN_DEMO.title,
  alternates: { canonical: ADMIN_DEMO.href },
  description: ADMIN_DEMO.description,
};

export const revalidate = 3600;

export default function AdminDemoPage() {
  return (
    <div className="space-y-8">
      <Reveal className="max-w-2xl space-y-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{ADMIN_DEMO.title}</h1>
        <p className="text-lg text-muted-foreground">
          The same to-do list and calendar that sit behind the login, filled with sample data.
          Change anything you like: it stays in your browser and resets when you reload. On the
          calendar, drag a task to another day to move it.
        </p>
      </Reveal>
      <Reveal delay={0.1}>
        <AdminDemoLoader />
      </Reveal>
    </div>
  );
}
