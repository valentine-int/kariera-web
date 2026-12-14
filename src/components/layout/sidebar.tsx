"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Compass } from "lucide-react";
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
  const eksplorasiItems = SIDEBAR_NAV_ITEMS.filter(
    (i) => i.section === "eksplorasi"
  );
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
          "relative flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isActive
            ? "bg-primary-soft font-semibold text-primary before:absolute before:top-2 before:bottom-2 before:left-0 before:w-1 before:rounded-r-full before:bg-primary"
            : "font-medium text-muted-foreground hover:bg-primary-soft/50 hover:text-foreground",
          collapsed && "justify-center px-0 before:hidden"
        )}
      >
        <Icon
          className={cn(
            "h-[18px] w-[18px] shrink-0",
            isActive ? "text-primary" : "text-muted-foreground"
          )}
          aria-hidden="true"
        />
        {!collapsed ? <span className="truncate">{item.label}</span> : null}
      </Link>
    );

    if (collapsed) {
      return (
        <Tooltip
          key={item.href}
          content={item.label}
          className="w-full justify-center"
        >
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
        collapsed ? "w-[72px]" : "w-60"
      )}
    >
      <div
        className={cn(
          "flex h-15 items-center border-b border-border px-4",
          collapsed ? "justify-center px-2" : "justify-between"
        )}
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Compass className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          {!collapsed ? (
            <span className="font-heading text-base font-extrabold tracking-tight text-primary">
              KARIERA
            </span>
          ) : null}
        </Link>

        {!collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Ciutkan sidebar"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary-soft/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {collapsed ? (
        <div className="flex justify-center border-b border-border py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Perluas sidebar"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary-soft/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        <div className="space-y-0.5">
          {!collapsed ? (
            <p className="px-3 pb-1.5 text-[11px] font-semibold text-muted-foreground">
              Menu utama
            </p>
          ) : null}
          {utamaItems.map(renderItem)}
        </div>

        <div className="space-y-0.5 border-t border-border pt-4">
          {!collapsed ? (
            <p className="px-3 pb-1.5 text-[11px] font-semibold text-muted-foreground">
              Mitra
            </p>
          ) : null}
          {eksplorasiItems.map(renderItem)}
        </div>

        <div className="space-y-0.5 border-t border-border pt-4">
          {!collapsed ? (
            <p className="px-3 pb-1.5 text-[11px] font-semibold text-muted-foreground">
              Akun
            </p>
          ) : null}
          {akunItems.map(renderItem)}
        </div>
      </nav>

      {!collapsed && user ? (
        <div className="border-t border-border p-3">
          <div className="rounded-lg border border-border bg-background/70 px-3 py-2.5">
            <p className="text-[11px] font-medium text-muted-foreground">
              Target kariermu
            </p>
            <p className="mt-0.5 truncate text-xs font-semibold text-foreground">
              {primaryRole?.name ?? "Belum dipilih"}
            </p>
            <p className="mt-0.5 tabular-nums text-[11px] font-medium text-primary">
              {user.streakDays} hari belajar rutin
            </p>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
