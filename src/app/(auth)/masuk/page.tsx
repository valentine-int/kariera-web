"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, Sparkles } from "lucide-react";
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

const loginSchema = z.object({
  email: z.string().trim().email("Masukkan alamat email yang valid"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function MasukPage() {
  const router = useRouter();
  const { toast } = useToast();
  const loginWithCredentials = useKarieraStore((s) => s.loginWithCredentials);
  const loginAsDemo = useKarieraStore((s) => s.loginAsDemo);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    loginWithCredentials({ email: values.email });
    const latestUser = useKarieraStore.getState().user;

    toast({
      title: "Berhasil masuk",
      description: `Selamat datang kembali, ${latestUser?.name ?? "Pengguna"}.`,
      variant: "success",
    });

    if (latestUser?.role === "university") {
      router.push("/universitas");
      return;
    }
    if (latestUser?.role === "company") {
      router.push("/perusahaan");
      return;
    }
    if (latestUser && !latestUser.onboardingCompleted) {
      router.push("/onboarding");
      return;
    }
    router.push("/dashboard");
  };

  const handleDemoLogin = () => {
    loginAsDemo();
    toast({
      title: "Masuk dengan akun demo",
      description: "Akun Rani Puspita siap digunakan (skor kesiapan 62).",
      variant: "success",
    });
    router.push("/dashboard");
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-2xl">Masuk ke Kariera</CardTitle>
        <CardDescription>
          Yuk, lanjutkan rencana belajar dan pantau perkembangan kariermu.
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
            atau
          </span>
          <span className="h-px w-full bg-border" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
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
              autoComplete="current-password"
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
            Masuk
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Belum punya akun?{" "}
          <Link
            href="/daftar"
            className="font-semibold text-primary hover:underline"
          >
            Daftar gratis
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
