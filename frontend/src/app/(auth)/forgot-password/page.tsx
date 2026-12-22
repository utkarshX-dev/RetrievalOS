"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Brand } from "@/components/ui/Brand";
import { Button, Input } from "@/components/ui/primitives";
import { api } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [devToken, setDevToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const res = await api<{ message: string; dev_reset_token?: string; notice?: string }>(
        "/api/v1/auth/forgot-password",
        { method: "POST", body: JSON.stringify({ email }) }
      );
      setMessage(res.message);
      if (res.dev_reset_token) {
        setDevToken(res.dev_reset_token);
        setToken(res.dev_reset_token);
      }
      setStep("reset");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ message: string }>("/api/v1/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, new_password: newPassword }),
      });
      toast.success(res.message);
      setMessage(res.message);
      setDevToken(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password reset failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="brutal-grid-bg flex min-h-screen flex-col items-center justify-center bg-[#080808] px-4 py-12 text-[#F4F4F4]">
      <div className="mb-8">
        <Brand href="/" />
      </div>
      <div className="w-full max-w-[420px] rounded-[2px] border-2 border-[#F4F4F4] bg-[#0D0D0D] p-7 shadow-[8px_8px_0px_#FFE600]">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold tracking-[1.2px] text-[#FFE600]">
            <span className="h-1.5 w-1.5 bg-[#FFE600]" />
            ACCOUNT RECOVERY
          </div>
          <h1 className="mt-2 text-[24px] font-bold tracking-[-0.6px] text-[#F4F4F4]">
            {step === "request" ? "Reset your password" : "Set a new password"}
          </h1>
          <p className="mt-1 text-[13px] text-[#9A9A9A]">
            {step === "request"
              ? "Enter your email to generate a password reset token."
              : "Provide your reset token and choose a new password."}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-[5px] border border-[#4A4A4A] bg-[#151515] px-3 py-2.5 text-[12.5px] text-[#F4F4F4]">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 rounded-[5px] border border-[#353535] bg-[#101010] px-3 py-2.5 text-[12.5px] text-[#BDBDBD]">
            {message}
          </div>
        )}
        {devToken && (
          <div className="mb-4 rounded-[5px] border border-[#353535] bg-[#0B0B0B] p-3 font-mono text-[10.5px] text-[#A2A2A2]">
            <div className="mb-1 text-[#777777]">DEV MODE RESET TOKEN (NO SMTP):</div>
            <div className="break-all text-[#F4F4F4]">{devToken}</div>
          </div>
        )}

        {step === "request" ? (
          <form onSubmit={handleRequest} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="mb-1.5 block text-[12px] text-[#A2A2A2]">
                Email address
              </label>
              <Input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </div>
            <Button type="submit" loading={busy} className="w-full h-10">
              Send reset instructions
            </Button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label htmlFor="reset-token" className="mb-1.5 block text-[12px] text-[#A2A2A2]">
                Reset token
              </label>
              <Input
                id="reset-token"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
              />
            </div>
            <div>
              <label htmlFor="new-pw" className="mb-1.5 block text-[12px] text-[#A2A2A2]">
                New password
              </label>
              <Input
                id="new-pw"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
            </div>
            <Button type="submit" loading={busy} className="w-full h-10">
              Update password
            </Button>
          </form>
        )}

        <div className="mt-6 border-t border-[#202020] pt-4 text-center text-[12.5px] text-[#777777]">
          <Link href="/login" className="text-[#F4F4F4] hover:underline">
            Back to log in
          </Link>
        </div>
      </div>
    </main>
  );
}
