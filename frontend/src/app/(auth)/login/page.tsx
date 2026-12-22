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
    <main className="brutal-grid-bg flex min-h-screen flex-col items-center justify-center bg-[#080808] px-4 py-12 text-[#F4F4F4]">
      <div className="mb-8">
        <Brand href="/" />
      </div>
      <div className="w-full max-w-[410px] rounded-[2px] border-2 border-[#F4F4F4] bg-[#0D0D0D] p-7 shadow-[8px_8px_0px_#FFE600]">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold tracking-[1.2px] text-[#FFE600]">
            <span className="h-1.5 w-1.5 bg-[#FFE600]" />
            AUTHENTICATION
          </div>
          <h1 className="mt-2 text-[26px] font-bold tracking-[-0.7px] text-[#F4F4F4]">
            Log in to RetriveOs
          </h1>
          <p className="mt-1 text-[13px] text-[#9A9A9A]">
            Access your RAG engineering workspace.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="rounded-[5px] border border-[#4A4A4A] bg-[#151515] px-3 py-2.5 text-[12.5px] text-[#F4F4F4]">
              {serverError}
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-[12px] text-[#A2A2A2]">
              Email address
            </label>
            <Input id="email" type="email" autoComplete="email" placeholder="you@company.com" {...register("email")} />
            {errors.email && (
              <p className="mt-1 text-[11.5px] text-[#BDBDBD]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="password" className="text-[12px] text-[#A2A2A2]">
                Password
              </label>
              <Link href="/forgot-password" className="text-[11.5px] text-[#777777] hover:text-[#F4F4F4]">
                Forgot password?
              </Link>
            </div>
            <Input id="password" type="password" autoComplete="current-password" placeholder="••••••••" {...register("password")} />
            {errors.password && (
              <p className="mt-1 text-[11.5px] text-[#BDBDBD]">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" loading={isSubmitting} className="w-full h-10 mt-2">
            Log in
          </Button>
        </form>

        <div className="mt-5 rounded-[6px] border border-[#292929] bg-[#0B0B0B] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[9.5px] tracking-[1px] uppercase text-[#858585]">
              DEV DEMO ACCOUNT
            </span>
            <button
              type="button"
              onClick={fillDemo}
              className="rounded-[2px] border-2 border-[#FFE600] bg-[#FFE600] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#080808] shadow-[2px_2px_0px_#F4F4F4] brutal-press active:translate-x-[1px] active:translate-y-[1px]"
            >
              Fill credentials
            </button>
          </div>
          <div className="mt-2 space-y-1 font-mono text-[11px] text-[#BDBDBD]">
            <div className="flex justify-between gap-2">
              <span className="text-[#777777]">Email</span>
              <span className="select-all text-[#F4F4F4]">demo@retriveos.dev</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#777777]">Password</span>
              <span className="select-all text-[#F4F4F4]">RetriveOsDemo123!</span>
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-[#202020] pt-4 text-center text-[12.5px] text-[#777777]">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-[#F4F4F4] hover:underline">
            Create one
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#080808]" />}>
      <LoginFormInner />
    </Suspense>
  );
}
