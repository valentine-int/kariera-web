"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MOBILE_DRAWER_ITEMS } from "@/components/layout/nav-config";
import { PageSkeleton } from "@/components/layout/page-states";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { Sheet } from "@/components/ui/sheet";
import { useKarieraStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const PUBLIC_APP_ROUTES = ["/universitas", "/perusahaan"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false);

  const hasHydrated = useKarieraStore((s) => s.hasHydrated);
  const isAuthenticated = useKarieraStore((s) => s.isAuthenticated);
  const user = useKarieraStore((s) => s.user);
  const hydrate = useKarieraStore((s) => s.hydrate);

  React.useEffect(() => {
    if (!hasHydrated) {
      hydrate();
    }
  }, [hasHydrated, hydrate]);

  const isPublicPlaceholder = PUBLIC_APP_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  React.useEffect(() => {
    if (!hasHydrated || isPublicPlaceholder) return;

    if (!isAuthenticated) {
      router.replace("/masuk");
      return;
    }

    if (user?.role === "student" && !user.onboardingCompleted) {
      router.replace("/onboarding");
      return;
    }

    if (user && user.role !== "student" && !pathname.startsWith("/pengaturan")) {
      router.replace("/403");
    }
  }, [hasHydrated, isAuthenticated, isPublicPlaceholder, pathname, router, user]);

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-background text-foreground">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div className="flex min-w-0 flex-1 flex-col pt-15">
        <Topbar
          sidebarCollapsed={sidebarCollapsed}
          onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-10">
          {!hasHydrated ? <PageSkeleton /> : children}
        </main>
      </div>

      <BottomNav />

      <Sheet
        open={mobileDrawerOpen}
        onOpenChange={setMobileDrawerOpen}
        side="left"
        title="Menu Kariera"
        description="Akses seluruh fitur platform"
      >
        <nav aria-label="Menu navigasi lainnya" className="space-y-1.5">
          {MOBILE_DRAWER_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileDrawerOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-[48px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-primary-soft/70"
                )}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </Sheet>
    </div>
  );
}
