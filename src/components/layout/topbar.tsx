"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  Compass,
  FolderKanban,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Settings,
  Sun,
  User as UserIcon,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { JOBS, RESOURCES, ROLES, SKILLS } from "@/lib/data";
import { useKarieraStore } from "@/lib/store";
import { cn, formatDateID } from "@/lib/utils";

interface TopbarProps {
  sidebarCollapsed?: boolean;
  onOpenMobileDrawer: () => void;
}

interface SearchMatch {
  id: string;
  label: string;
  category: string;
  href: string;
}

export function Topbar({
  sidebarCollapsed = false,
  onOpenMobileDrawer,
}: TopbarProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { toast } = useToast();

  const user = useKarieraStore((s) => s.user);
  const activities = useKarieraStore((s) => s.activities);
  const careerGoal = useKarieraStore((s) => s.careerGoal);
  const resetDemoData = useKarieraStore((s) => s.resetDemoData);
  const logout = useKarieraStore((s) => s.logout);

  const [query, setQuery] = React.useState("");
  const [searchFocused, setSearchFocused] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [avatarOpen, setAvatarOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  const searchRef = React.useRef<HTMLDivElement>(null);
  const notifRef = React.useRef<HTMLDivElement>(null);
  const avatarRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (avatarRef.current && !avatarRef.current.contains(target)) {
        setAvatarOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchFocused(false);
        setNotifOpen(false);
        setAvatarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const searchResults = React.useMemo<SearchMatch[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const matches: SearchMatch[] = [];
    for (const role of ROLES) {
      if (role.name.toLowerCase().includes(q)) {
        matches.push({
          id: role.id,
          label: role.name,
          category: "Peran",
          href: `/skill-gap?roleId=${role.id}`,
        });
      }
    }
    for (const skill of SKILLS) {
      if (skill.name.toLowerCase().includes(q)) {
        matches.push({
          id: skill.id,
          label: skill.name,
          category: "Kompetensi",
          href: `/kompetensi?skill=${skill.id}`,
        });
      }
    }
    for (const resource of RESOURCES) {
      if (resource.title.toLowerCase().includes(q)) {
        matches.push({
          id: resource.id,
          label: resource.title,
          category: "Materi Belajar",
          href: `/belajar?q=${encodeURIComponent(resource.title)}`,
        });
      }
    }
    for (const job of JOBS) {
      if (
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q)
      ) {
        matches.push({
          id: job.id,
          label: `${job.title} — ${job.company}`,
          category: "Lowongan",
          href: `/lowongan/${job.id}`,
        });
      }
    }
    return matches.slice(0, 8);
  }, [query]);

  const pendingMilestones = React.useMemo(
    () => (careerGoal?.milestones ?? []).filter((m) => !m.done),
    [careerGoal]
  );

  const initials = React.useMemo(() => {
    if (!user?.name) return "KR";
    return user.name
      .split(" ")
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");
  }, [user?.name]);

  const handleResetDemo = () => {
    resetDemoData();
    setAvatarOpen(false);
    toast({
      title: "Data demo dikembalikan",
      description: "Profil Rani dan seluruh progres awalnya sudah dipulihkan.",
      variant: "success",
    });
  };

  const handleLogout = () => {
    logout();
    setAvatarOpen(false);
    router.push("/masuk");
  };

  return (
    <header
      className={cn(
        "fixed top-0 right-0 left-0 z-30 flex h-15 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur transition-[left] duration-200 sm:px-6 lg:px-8",
        sidebarCollapsed ? "lg:left-[72px]" : "lg:left-60"
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileDrawer}
          aria-label="Buka menu navigasi"
          className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors hover:bg-primary-soft/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link
          href="/dashboard"
          className="flex shrink-0 items-center gap-2 rounded-lg lg:hidden"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-heading text-sm font-extrabold tracking-tight text-primary">
            KARIERA
          </span>
        </Link>

        <div ref={searchRef} className="relative hidden w-full max-w-md sm:block">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchFocused(true);
            }}
            onFocus={() => setSearchFocused(true)}
            placeholder="Cari kemampuan, peran, materi, atau lowongan..."
            aria-label="Pencarian cepat"
            className="flex min-h-[40px] w-full rounded-lg border border-border bg-background/70 py-2 pr-3.5 pl-10 text-sm font-normal text-foreground placeholder:text-muted-foreground transition-colors focus-visible:border-primary focus-visible:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25"
          />

          {searchFocused && query.trim().length > 0 ? (
            <div className="absolute top-full left-0 z-50 mt-1.5 w-full rounded-xl border border-border bg-surface p-1.5 shadow-lg">
              {searchResults.length > 0 ? (
                <ul role="listbox" className="max-h-72 overflow-y-auto">
                  {searchResults.map((match) => (
                    <li key={`${match.category}-${match.id}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          setSearchFocused(false);
                          router.push(match.href);
                        }}
                        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="truncate font-medium text-foreground">
                          {match.label}
                        </span>
                        <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                          {match.category}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-3 text-sm text-muted-foreground">
                  Tidak ada hasil untuk &ldquo;{query.trim()}&rdquo;.
                </p>
              )}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {mounted ? (
          <button
            type="button"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
            aria-label={
              resolvedTheme === "dark"
                ? "Aktifkan mode terang"
                : "Aktifkan mode gelap"
            }
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-foreground transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>
        ) : null}

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setAvatarOpen(false);
            }}
            aria-label="Notifikasi"
            aria-expanded={notifOpen}
            className="relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-foreground transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Bell className="h-5 w-5" />
            {pendingMilestones.length > 0 ? (
              <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-warning" />
            ) : null}
          </button>

          {notifOpen ? (
            <div className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-surface p-4 shadow-xl">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-heading text-sm font-bold text-foreground">
                  Notifikasi &amp; Target
                </h2>
                <Link
                  href="/karier"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Lihat karier
                </Link>
              </div>
              <div className="max-h-64 space-y-2.5 overflow-y-auto">
                {pendingMilestones.slice(0, 2).map((ms) => (
                  <Link
                    key={ms.id}
                    href="/karier"
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-xl border border-border bg-primary-soft/50 p-2.5 text-xs transition-colors hover:bg-primary-soft"
                  >
                    <p className="font-semibold text-foreground">{ms.title}</p>
                    <p className="mt-0.5 text-muted-foreground">
                      Tenggat: {formatDateID(ms.dueDate)}
                    </p>
                  </Link>
                ))}
                {activities.slice(0, 3).map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-border p-2.5 text-xs"
                  >
                    <p className="font-medium text-foreground">{act.title}</p>
                    <p className="mt-0.5 text-muted-foreground">
                      {formatDateID(act.createdAt)}
                    </p>
                  </div>
                ))}
                {pendingMilestones.length === 0 && activities.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">
                    Belum ada notifikasi baru.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <div ref={avatarRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setAvatarOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-label="Menu akun pengguna"
            aria-expanded={avatarOpen}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-left transition-colors hover:border-primary/30 hover:bg-primary-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-primary-foreground">
              {initials}
            </span>
            <span className="hidden max-w-[130px] truncate text-xs font-semibold text-foreground md:inline">
              {user?.name ?? "Tamu"}
            </span>
          </button>

          {avatarOpen ? (
            <div className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-border bg-surface p-2 shadow-xl">
              <div className="border-b border-border px-3 py-2.5">
                <p className="truncate text-sm font-bold text-foreground">
                  {user?.name ?? "Pengguna Kariera"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user?.email ?? "Belum masuk"}
                </p>
              </div>
              <div className="mt-1 space-y-1">
                <Link
                  href="/portofolio"
                  onClick={() => setAvatarOpen(false)}
                  className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-primary-soft"
                >
                  <FolderKanban className="h-4 w-4 text-primary" aria-hidden="true" />
                  Portofolio
                </Link>
                {user?.username ? (
                  <Link
                    href={`/u/${user.username}`}
                    onClick={() => setAvatarOpen(false)}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-primary-soft"
                  >
                    <UserIcon className="h-4 w-4 text-primary" aria-hidden="true" />
                    Lihat profil publik
                  </Link>
                ) : null}
                <Link
                  href="/pengaturan"
                  onClick={() => setAvatarOpen(false)}
                  className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-primary-soft"
                >
                  <Settings className="h-4 w-4 text-primary" aria-hidden="true" />
                  Pengaturan
                </Link>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-foreground hover:bg-primary-soft"
                >
                  <RotateCcw className="h-4 w-4 text-primary" aria-hidden="true" />
                  Pulihkan data demo
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-danger hover:bg-danger-soft"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Keluar
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
