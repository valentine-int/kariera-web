"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ExternalLink,
  FolderKanban,
  LogOut,
  Moon,
  RotateCcw,
  Settings,
  Sun,
  User as UserIcon,
} from "lucide-react";
import { MOBILE_PRIMARY_TABS } from "@/components/layout/nav-config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { ROLE_MAP } from "@/lib/data";
import { useKarieraStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { toast } = useToast();

  const [profileOpen, setProfileOpen] = React.useState(false);

  const user = useKarieraStore((s) => s.user);
  const resetDemoData = useKarieraStore((s) => s.resetDemoData);
  const logout = useKarieraStore((s) => s.logout);

  const isProfileSectionActive =
    pathname.startsWith("/portofolio") || pathname.startsWith("/pengaturan");

  const primaryRole = user ? ROLE_MAP[user.primaryRoleId] : null;

  const handleResetDemo = () => {
    resetDemoData();
    setProfileOpen(false);
    toast({
      title: "Data demo dikembalikan",
      description: "Data akun demo Rani telah dipulihkan.",
      variant: "success",
    });
  };

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    router.push("/masuk");
  };

  return (
    <>
      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-1 py-1">
          {MOBILE_PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              pathname === tab.href ||
              (tab.href !== "/dashboard" && pathname.startsWith(`${tab.href}/`));

            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "font-semibold text-primary before:absolute before:top-0 before:h-0.5 before:w-7 before:rounded-full before:bg-primary"
                    : "font-medium text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            aria-expanded={profileOpen}
            className={cn(
              "flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isProfileSectionActive || profileOpen
                ? "text-primary font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <UserIcon className="h-5 w-5" aria-hidden="true" />
            <span className="truncate">Profil</span>
          </button>
        </div>
      </nav>

      <Sheet
        open={profileOpen}
        onOpenChange={setProfileOpen}
        side="bottom"
        title="Profil Pengguna"
        description="Ringkasan akun dan pintasan cepat"
      >
        <div className="space-y-4 pb-2">
          <div className="rounded-2xl border border-border bg-primary-soft/60 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-heading text-base font-bold text-foreground">
                  {user?.name ?? "Tamu Kariera"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user?.email ?? "Belum masuk"}
                </p>
                {user?.university ? (
                  <p className="mt-1 text-xs text-foreground">
                    {user.university} — {user.major} (Sem. {user.semester})
                  </p>
                ) : null}
              </div>
              {primaryRole ? (
                <Badge variant="soft" className="shrink-0">
                  {primaryRole.name}
                </Badge>
              ) : null}
            </div>
          </div>

          <div className="grid gap-2">
            <Link
              href="/portofolio"
              onClick={() => setProfileOpen(false)}
              className="flex min-h-[48px] items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-foreground hover:bg-primary-soft/60"
            >
              <span className="flex items-center gap-3">
                <FolderKanban className="h-5 w-5 text-primary" aria-hidden="true" />
                Portofolio Saya
              </span>
              <span className="text-xs text-muted-foreground">Kelola bukti</span>
            </Link>

            {user?.username ? (
              <Link
                href={`/u/${user.username}`}
                onClick={() => setProfileOpen(false)}
                className="flex min-h-[48px] items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-foreground hover:bg-primary-soft/60"
              >
                <span className="flex items-center gap-3">
                  <ExternalLink className="h-5 w-5 text-primary" aria-hidden="true" />
                  Portofolio Publik
                </span>
                <span className="text-xs text-muted-foreground">/u/{user.username}</span>
              </Link>
            ) : null}

            <Link
              href="/pengaturan"
              onClick={() => setProfileOpen(false)}
              className="flex min-h-[48px] items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-foreground hover:bg-primary-soft/60"
            >
              <span className="flex items-center gap-3">
                <Settings className="h-5 w-5 text-primary" aria-hidden="true" />
                Pengaturan & Preferensi
              </span>
              <span className="text-xs text-muted-foreground">Tema, ekspor</span>
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {resolvedTheme === "dark" ? (
                <>
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  Mode Terang
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  Mode Gelap
                </>
              )}
            </Button>
            <Button variant="secondary" className="flex-1" onClick={handleResetDemo}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset demo
            </Button>
          </div>

          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full text-danger hover:bg-danger-soft hover:text-danger"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Keluar akun
          </Button>
        </div>
      </Sheet>
    </>
  );
}
