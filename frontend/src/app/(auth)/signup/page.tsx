"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Brand } from "@/components/ui/Brand";
import { Button, Input } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers";

const signupSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type SignupForm = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupForm>({ resolver: zodResolver(signupSchema) });

  const onSubmit = async (data: SignupForm) => {
    setServerError(null);
    try {
      await signup(data.name, data.email, data.password);
      toast.success("Workspace created");
      router.push("/dashboard");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Could not create account");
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
            GET STARTED
          </div>
          <h1 className="mt-3 text-[28px] font-semibold tracking-[-0.04em] text-white">
            Create your account
          </h1>
          <p className="mt-1 text-[13px] text-[#94A3B8]">
            A dedicated workspace is created automatically.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-2.5 text-[12.5px] text-[#FFFFFF]">
              {serverError}
            </div>
          )}

          <div>
            <label htmlFor="name" className="mb-1.5 block text-[12px] text-[#94A3B8]">
              Full name
            </label>
            <Input id="name" type="text" autoComplete="name" placeholder="Alex Rivera" {...register("name")} />
            {errors.name && (
              <p className="mt-1 text-[11.5px] text-[#94A3B8]">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-[12px] text-[#94A3B8]">
              Work email
            </label>
            <Input id="email" type="email" autoComplete="email" placeholder="alex@company.com" {...register("email")} />
            {errors.email && (
              <p className="mt-1 text-[11.5px] text-[#94A3B8]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-[12px] text-[#94A3B8]">
              Password
            </label>
            <Input id="password" type="password" autoComplete="new-password" placeholder="Minimum 8 characters" {...register("password")} />
            {errors.password && (
              <p className="mt-1 text-[11.5px] text-[#94A3B8]">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" loading={isSubmitting} className="w-full h-10 mt-2">
            Create workspace
          </Button>
        </form>

        <div className="mt-6 border-t border-[#1E293B] pt-4 text-center text-[12.5px] text-[#64748B]">
          Already have an account?{" "}
          <Link href="/login" className="text-[#FFFFFF] hover:underline">
            Log in
          </Link>
        </div>
      </div>
    </main>
  );
}
