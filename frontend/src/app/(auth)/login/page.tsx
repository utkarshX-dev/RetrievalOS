"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Brand } from "@/components/ui/Brand";
import { Button, Input } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

function LoginFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const fillDemo = () => {
    setValue("email", "demo@retriveos.dev", { shouldValidate: true });
    setValue("password", "RetriveOsDemo123!", { shouldValidate: true });
    setServerError(null);
  };

  const onSubmit = async (data: LoginForm) => {
    setServerError(null);
    try {
      await login(data.email, data.password);
      toast.success("Signed in successfully");
      const next = params.get("next");
      router.push(next && next.startsWith("/") ? next : "/dashboard");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Sign in failed");
    }
  };

  return (
    <main className="brutal-grid-bg flex min-h-screen flex-col items-center justify-center bg-[#080B12] px-4 py-12 text-[#FFFFFF]">
      <div className="mb-8">
        <Brand href="/" />
      </div>
      <div className="w-full max-w-[410px] rounded-2xl border border-[#1E293B] bg-[#111827]/95 p-7 shadow-[0_24px_70px_rgba(0,0,0,0.35)] backdrop-blur">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2563EB]/25 bg-[#2563EB]/10 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] text-[#93C5FD]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
            AUTHENTICATION
          </div>
          <h1 className="mt-3 text-[28px] font-semibold tracking-[-0.04em] text-white">
            Log in to RetriveOs
          </h1>
          <p className="mt-1 text-[13px] text-[#94A3B8]">
            Pick up where your AI systems work left off.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-2.5 text-[12.5px] text-[#FFFFFF]">
              {serverError}
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-[12px] text-[#94A3B8]">
              Email address
            </label>
            <Input id="email" type="email" autoComplete="email" placeholder="you@company.com" {...register("email")} />
            {errors.email && (
              <p className="mt-1 text-[11.5px] text-[#94A3B8]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="password" className="text-[12px] text-[#94A3B8]">
                Password
              </label>
              <Link href="/forgot-password" className="text-[11.5px] text-[#64748B] hover:text-[#FFFFFF]">
                Forgot password?
              </Link>
            </div>
            <Input id="password" type="password" autoComplete="current-password" placeholder="••••••••" {...register("password")} />
            {errors.password && (
              <p className="mt-1 text-[11.5px] text-[#94A3B8]">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" loading={isSubmitting} className="w-full h-10 mt-2">
            Log in
          </Button>
        </form>

        <div className="mt-5 rounded-lg border border-[#1E293B] bg-[#111827] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[9.5px] tracking-[1px] uppercase text-[#94A3B8]">
              DEV DEMO ACCOUNT
            </span>
            <button
              type="button"
              onClick={fillDemo}
              className="rounded-lg border border-[#2563EB] bg-[#2563EB] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#3B82F6]"
            >
              Fill credentials
            </button>
          </div>
          <div className="mt-2 space-y-1 font-mono text-[11px] text-[#94A3B8]">
            <div className="flex justify-between gap-2">
              <span className="text-[#64748B]">Email</span>
              <span className="select-all text-[#FFFFFF]">demo@retriveos.dev</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#64748B]">Password</span>
              <span className="select-all text-[#FFFFFF]">RetriveOsDemo123!</span>
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-[#1E293B] pt-4 text-center text-[12.5px] text-[#64748B]">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-[#FFFFFF] hover:underline">
            Create one
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#080B12]" />}>
      <LoginFormInner />
    </Suspense>
  );
}
