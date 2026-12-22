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
    <header className="sticky top-0 z-40 w-full border-b-2 border-[#292929] bg-[#080808]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-6 lg:px-[104px]">
        <Brand href="/" />

        <nav className="hidden items-center gap-6 lg:gap-7 md:flex">
          {navLinks.map((link) => {
            const active =
              !link.href.startsWith("/#") && pathname.startsWith(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => playClick("tick")}
                className={cn(
                  "font-mono text-[12px] font-semibold uppercase tracking-[0.06em] transition-colors px-1.5 py-1",
                  active
                    ? "bg-[#FFE600] text-[#080808]"
                    : "text-[#B0B0B0] hover:text-[#FFE600]"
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
              "inline-flex h-9 items-center gap-1.5 rounded-[2px] border-2 px-2.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] brutal-press",
              sfxEnabled
                ? "border-[#39FF88] bg-[#39FF88]/15 text-[#39FF88] shadow-[2px_2px_0px_#39FF88]"
                : "border-[#353535] bg-[#101010] text-[#A2A2A2] brutal-press-secondary"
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
                className="font-mono text-[12px] font-semibold uppercase tracking-[0.05em] text-[#F4F4F4] px-2 transition-colors hover:text-[#FFE600]"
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
          className="flex h-10 w-10 items-center justify-center rounded-[2px] border-2 border-[#3F3F3F] bg-[#121212] text-[#FFE600] brutal-press brutal-press-secondary md:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="border-t-2 border-[#292929] bg-[#0B0B0B] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-2.5">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => {
                  playClick("tick");
                  setOpen(false);
                }}
                className="rounded-[2px] border border-[#242424] bg-[#121212] px-3 py-2 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-[#F4F4F4] hover:border-[#FFE600] hover:text-[#FFE600]"
              >
                {link.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={toggleSfx}
              className="flex items-center justify-center gap-2 rounded-[2px] border-2 border-[#353535] bg-[#121212] px-3 py-2 font-mono text-[11px] font-bold uppercase text-[#BDBDBD]"
            >
              {sfxEnabled ? <Volume2 size={13} className="text-[#39FF88]" /> : <VolumeX size={13} />}
              <span>Mechanical SFX: {sfxEnabled ? "ON" : "OFF"}</span>
            </button>
            <div className="mt-2 flex flex-col gap-2 border-t-2 border-[#232323] pt-3">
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
