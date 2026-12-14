"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Compass, Sparkles } from "lucide-react";
import { SIDEBAR_NAV_ITEMS } from "@/components/layout/nav-config";
import { Tooltip } from "@/components/ui/tooltip";
import { ROLE_MAP } from "@/lib/data";
import { useKarieraStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();
  const user = useKarieraStore((s) => s.user);
  const primaryRole = user ? ROLE_MAP[user.primaryRoleId] : null;

  const utamaItems = SIDEBAR_NAV_ITEMS.filter((i) => i.section === "utama");
  const eksplorasiItems = SIDEBAR_NAV_ITEMS.filter((i) => i.section === "eksplorasi");
  const akunItems = SIDEBAR_NAV_ITEMS.filter((i) => i.section === "akun");

  const renderItem = (item: (typeof SIDEBAR_NAV_ITEMS)[number]) => {
    const isActive =
      pathname === item.href ||
      (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
    const Icon = item.icon;

    const linkContent = (
      <Link
        href={item.href}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isActive
            ? "bg-primary text-primary-foreground shadow-xs"
            : "text-foreground hover:bg-primary-soft/70 hover:text-primary",
          collapsed && "justify-center px-0"
        )}
      >
        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        {!collapsed ? <span className="truncate">{item.label}</span> : null}
      </Link>
    );

    if (collapsed) {
      return (
        <Tooltip key={item.href} content={item.label} className="w-full justify-center">
          {linkContent}
        </Tooltip>
      );
    }

    return <React.Fragment key={item.href}>{linkContent}</React.Fragment>;
  };

  return (
    <aside
      aria-label="Navigasi utama"
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 lg:flex",
        collapsed ? "w-[76px]" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center border-b border-border px-4",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          {!collapsed ? (
            <span className="font-heading text-lg font-extrabold tracking-tight text-primary">
              Kariera
            </span>
          ) : null}
        </Link>

        {!collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Ciutkan sidebar"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        ) : null}
      </div>

      {collapsed ? (
        <div className="flex justify-center border-b border-border py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Perluas sidebar"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      ) : null}

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          {!collapsed ? (
            <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Menu Utama
            </p>
          ) : null}
          {utamaItems.map(renderItem)}
        </div>

        <div className="space-y-1 border-t border-border pt-4">
          {!collapsed ? (
            <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Ekosistem
            </p>
          ) : null}
          {eksplorasiItems.map(renderItem)}
        </div>

        <div className="space-y-1 border-t border-border pt-4">
          {akunItems.map(renderItem)}
        </div>
      </nav>

      {!collapsed && user ? (
        <div className="border-t border-border p-3">
          <div className="rounded-xl bg-primary-soft/75 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Peran Target Aktif</span>
            </div>
            <p className="mt-1 truncate text-sm font-bold text-foreground">
              {primaryRole?.name ?? "Belum dipilih"}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Streak belajar: {user.streakDays} hari
            </p>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
