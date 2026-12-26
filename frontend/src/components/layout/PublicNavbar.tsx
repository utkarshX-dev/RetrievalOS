"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Palette, Volume2, VolumeX, X } from "lucide-react";
import { useState } from "react";
import { Brand } from "@/components/ui/Brand";
import { LinkButton } from "@/components/ui/primitives";
import { useAuth, useTheme, type AppTheme } from "@/components/providers";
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
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);

  const themes: { id: AppTheme; label: string; color: string }[] = [
    { id: "blue", label: "Blue", color: "#2563EB" },
    { id: "black", label: "Black", color: "#050505" },
    { id: "coffee", label: "Coffee", color: "#C6A477" },
    { id: "red", label: "Red", color: "#E15858" },
    { id: "green", label: "Green", color: "#34A853" },
  ];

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
          <div className="relative">
            <button
              type="button"
              onClick={() => setThemeOpen((value) => !value)}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
              aria-label="Change theme"
              aria-expanded={themeOpen}
            >
              <Palette size={13} />
              <span>{themes.find((item) => item.id === theme)?.label}</span>
            </button>
            {themeOpen && (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-40 cursor-default"
                  aria-label="Close theme menu"
                  onClick={() => setThemeOpen(false)}
                />
                <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[190px] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl">
                  <div className="px-2 pb-2 pt-1 font-mono text-[9.5px] uppercase tracking-[0.8px] text-[var(--text-muted)]">
                    Appearance
                  </div>
                  {themes.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTheme(item.id);
                        setThemeOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-[12.5px] transition-colors ${
                        theme === item.id
                          ? "bg-[var(--elevated)] text-[var(--text-primary)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--elevated)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/20"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.label}
                      {theme === item.id && (
                        <span className="ml-auto font-mono text-[9px] text-[var(--text-secondary)]">ACTIVE</span>
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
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
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2">
              <div className="px-2 pb-2 pt-1 font-mono text-[9.5px] uppercase tracking-[0.8px] text-[var(--text-muted)]">
                Appearance
              </div>
              <div className="grid grid-cols-2 gap-2">
                {themes.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTheme(item.id)}
                    className={`flex h-9 items-center gap-2 rounded-lg border px-2.5 text-[12px] ${
                      theme === item.id
                        ? "border-[var(--accent)] bg-[var(--elevated)] text-[var(--text-primary)]"
                        : "border-[var(--border)] text-[var(--text-secondary)]"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/20"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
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
