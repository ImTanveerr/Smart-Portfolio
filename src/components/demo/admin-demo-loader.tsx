"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

export const AdminDemoLoader = dynamic(() => import("@/components/demo/admin-demo"), {
  ssr: false,
  loading: () => <Skeleton className="h-[40rem] w-full rounded-xl" />,
});
