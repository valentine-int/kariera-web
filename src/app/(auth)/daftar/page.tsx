"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, Building2, GraduationCap, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { useKarieraStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama wajib diisi minimal 2 karakter"),
  email: z.string().trim().email("Masukkan alamat email yang valid"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
  role: z.enum(["student", "university", "company"]),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

const ROLE_OPTIONS: { value: UserRole; label: string; icon: typeof User }[] = [
  { value: "student", label: "Mahasiswa", icon: User },
  { value: "university", label: "Universitas", icon: GraduationCap },
  { value: "company", label: "Perusahaan", icon: Building2 },
];

export default function DaftarPage() {
  const router = useRouter();
  const { toast } = useToast();
  const registerAccount = useKarieraStore((s) => s.registerAccount);
  const loginAsDemo = useKarieraStore((s) => s.loginAsDemo);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "student",
    },
  });

  const selectedRole = watch("role");

  const onSubmit = (values: RegisterFormValues) => {
    registerAccount({
      name: values.name,
      email: values.email,
      role: values.role,
    });

    toast({
      title: "Akun berhasil dibuat",
      description:
        values.role === "student"
          ? "Lanjutkan pengisian profil dan penilaian skill awal."
          : "Mengarahkan ke halaman peran terkait.",
      variant: "success",
    });

    if (values.role === "university") {
      router.push("/universitas");
      return;
    }
    if (values.role === "company") {
      router.push("/perusahaan");
      return;
    }
    router.push("/onboarding");
  };

  const handleDemoLogin = () => {
    loginAsDemo();
    toast({
      title: "Masuk dengan akun demo",
      description: "Akun Rani Puspita siap digunakan.",
      variant: "success",
    });
    router.push("/dashboard");
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-2xl">Buat Akun Kariera</CardTitle>
        <CardDescription>
          Petakan kesiapan skill dan susun rencana belajarmu dalam beberapa menit.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <Button
          type="button"
          variant="secondary"
          onClick={handleDemoLogin}
          className="w-full"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Masuk dengan akun demo
        </Button>

        <div className="relative flex items-center justify-center">
          <span className="h-px w-full bg-border" />
          <span className="bg-surface px-3 text-xs font-medium text-muted-foreground">
            atau daftar akun baru
          </span>
          <span className="h-px w-full bg-border" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label>Pilih peran</Label>
            <div className="grid grid-cols-3 gap-2">
              {ROLE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = selectedRole === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setValue("role", opt.value)}
                    aria-pressed={active}
                    className={cn(
                      "flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border bg-surface text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name">Nama lengkap</Label>
            <Input
              id="name"
              placeholder="Contoh: Raka Pratama"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            {errors.name ? (
              <p className="text-xs font-medium text-danger" role="alert">
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="nama@kampus.ac.id"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email ? (
              <p className="text-xs font-medium text-danger" role="alert">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Kata sandi</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimal 6 karakter"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            {errors.password ? (
              <p className="text-xs font-medium text-danger" role="alert">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            Daftar & Mulai
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Sudah punya akun?{" "}
          <Link
            href="/masuk"
            className="font-semibold text-primary hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
