"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  CalendarDays,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LayoutList,
  ListTodo,
  Mail,
  Newspaper,
  NotebookText,
  Sparkles,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { sectionMenuLabel } from "@/lib/content/section-layouts";
import { Badge } from "@/components/ui/badge";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/posts", label: "Posts", icon: Newspaper },
  { href: "/admin/sections", label: "Sections", icon: LayoutList },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/todos", label: "Todo", icon: ListTodo },
  { href: "/admin/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/admin/skills", label: "Stack", icon: Sparkles },
  { href: "/admin/profile", label: "Profile", icon: UserRound },
];

export function AdminNav({
  unreadMessageCount = 0,
  menuSections = [],
}: {
  unreadMessageCount?: number;
  menuSections?: { id: string; title: string }[];
}) {
  const pathname = usePathname();
  // Sections in the site's top menu get their own link here too.
  const allLinks = links.flatMap((link) =>
    link.href === "/admin/sections"
      ? [
          ...menuSections.map(({ id, title }) => ({
            href: `/admin/sections/${id}`,
            label: sectionMenuLabel(title),
            icon: /education|training/i.test(title) ? GraduationCap : NotebookText,
          })),
          link,
        ]
      : [link]
  );
  // The most specific match, so only one link is highlighted at a time.
  const activeHref = allLinks
    .map((link) => link.href)
    .filter((href) => pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <nav className="flex flex-wrap items-center gap-1">
      {allLinks.map((link) => {
        const isActive = link.href === activeHref;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-label={link.label}
            title={link.label}
            className={cn(
              "relative flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground",
              isActive && "text-foreground"
            )}
          >
            {isActive && (
              // Same trick as the public navbar's active pill: a shared
              // layoutId makes framer-motion animate it sliding between
              // links instead of popping into place.
              <motion.span
                layoutId="admin-nav-active-pill"
                className="absolute inset-0 rounded-full bg-muted"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <link.icon className="relative size-4" />
            <span className="relative hidden min-[1400px]:inline">{link.label}</span>
            {link.href === "/admin/messages" && unreadMessageCount > 0 && (
              <Badge className="relative h-4 min-w-4 justify-center rounded-full px-1 text-[10px]">
                {unreadMessageCount}
              </Badge>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
