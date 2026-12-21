"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Brand } from "@/components/ui/Brand";
import { LinkButton } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers";

const navLinks = [
  { label: "Product", href: "/#product" },
  { label: "Features", href: "/features" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Documentation", href: "/docs" },
];

export default function PublicNavbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#232323] bg-[#080808]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-6 lg:px-[120px]">
        <Brand href="/" />

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const active =
              link.href !== "/#product" && pathname.startsWith(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`text-[13px] font-medium leading-[17px] transition-colors ${
                  active
                    ? "text-[#F4F4F4]"
                    : "text-[#A2A2A2] hover:text-[#F4F4F4]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-[22px] md:flex">
          {user ? (
            <LinkButton href="/dashboard" size="sm" arrow>
              Dashboard
            </LinkButton>
          ) : (
            <>
              <Link
                href="/login"
                className="text-[13px] font-medium leading-[17px] text-[#F4F4F4] transition-opacity hover:opacity-80"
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
          onClick={() => setOpen((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-[5px] border border-[#292929] text-[#F4F4F4] md:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X size={16} /> : <Menu size={16} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#232323] bg-[#0B0B0B] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-1.5 text-[14px] text-[#A2A2A2] hover:text-[#F4F4F4]"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-[#232323] pt-3">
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
