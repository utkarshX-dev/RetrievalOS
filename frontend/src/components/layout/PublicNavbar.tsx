"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Volume2, VolumeX, X } from "lucide-react";
import { useState } from "react";
import { Brand } from "@/components/ui/Brand";
import { LinkButton } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers";
import { useClickSound } from "@/components/ui/SoundProvider";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Product", href: "/#product" },
  { label: "Features", href: "/features" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Docs", href: "/docs" },
];

export default function PublicNavbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { enabled: sfxEnabled, toggle: toggleSfx, playClick } = useClickSound();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1E293B] bg-[#080B12]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Brand href="/" />

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active =
              !link.href.startsWith("/#") && pathname.startsWith(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => playClick("tick")}
                className={cn(
                  "rounded-full px-3 py-2 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-[#1E293B] text-white"
                    : "text-[#94A3B8] hover:bg-[#111827] hover:text-white"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={toggleSfx}
            title="Toggle tactile mechanical click sound"
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium brutal-press",
              sfxEnabled
                ? "border-[#A3E635]/40 bg-[#A3E635]/10 text-[#A3E635]"
                : "border-[#1E293B] bg-[#111827] text-[#94A3B8] hover:border-[#334155]"
            )}
          >
            {sfxEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>SFX:{sfxEnabled ? "ON" : "OFF"}</span>
          </button>

          {user ? (
            <LinkButton href="/dashboard" size="sm" arrow>
              Dashboard
            </LinkButton>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => playClick("tick")}
                className="rounded-full px-3 py-2 text-[13px] font-medium text-[#94A3B8] transition-colors hover:text-white"
              >
                Log in
              </Link>
              <LinkButton href="/signup" size="sm" arrow>
                Get Started
              </LinkButton>
            </>
          )}
        </div>

        <button
          onClick={() => {
            playClick("default");
            setOpen((v) => !v);
          }}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#1E293B] bg-[#111827] text-[#94A3B8] transition-colors hover:border-[#334155] hover:text-white md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          aria-controls="public-navigation"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div id="public-navigation" className="border-t border-[#1E293B] bg-[#080B12] px-4 py-4 sm:px-6 md:hidden">
          <div className="flex flex-col gap-2.5">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => {
                  playClick("tick");
                  setOpen(false);
                }}
                className="rounded-lg border border-[#1E293B] bg-[#111827] px-3.5 py-2.5 text-[13px] font-medium text-[#CBD5E1] transition-colors hover:border-[#334155] hover:bg-[#1E293B] hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={toggleSfx}
              className="flex items-center justify-center gap-2 rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-2.5 text-[12px] font-medium text-[#94A3B8]"
            >
              {sfxEnabled ? <Volume2 size={13} className="text-[#2563EB]" /> : <VolumeX size={13} />}
              <span>Mechanical SFX: {sfxEnabled ? "ON" : "OFF"}</span>
            </button>
            <div className="mt-2 flex flex-col gap-2 border-t border-[#1E293B] pt-4">
              {user ? (
                <LinkButton href="/dashboard" size="sm" arrow>
                  Dashboard
                </LinkButton>
              ) : (
                <>
                  <LinkButton href="/login" variant="secondary" size="sm">
                    Log in
                  </LinkButton>
                  <LinkButton href="/signup" size="sm" arrow>
                    Get Started
                  </LinkButton>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
