import Link from "next/link";
import { Brand } from "@/components/ui/Brand";

export default function PublicFooter() {
  return (
    <footer className="w-full border-t border-[#1E293B] bg-[#080B12]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 py-10 sm:flex-row sm:items-center">
          <Brand href="/" />
          <nav className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] font-medium text-[#94A3B8]">
            <Link href="/#product" className="transition-colors hover:text-[#2563EB]">
              Product
            </Link>
            <Link href="/#promo" className="transition-colors hover:text-[#2563EB]">
              Promo
            </Link>
            <Link href="/features" className="transition-colors hover:text-[#2563EB]">
              Features
            </Link>
            <Link href="/how-it-works" className="transition-colors hover:text-[#2563EB]">
              How It Works
            </Link>
            <Link href="/docs" className="transition-colors hover:text-[#2563EB]">
              Docs
            </Link>
            <Link href="/docs#api-reference" className="transition-colors hover:text-[#2563EB]">
              API
            </Link>
          </nav>
        </div>
        <div className="flex flex-col items-start justify-between gap-3 border-t border-[#1E293B] py-5 sm:flex-row sm:items-center">
          <span className="text-[12px] text-[#64748B]">
            © 2026 RETRIVEOS. ALL RIGHTS RESERVED.
          </span>
          <div className="flex items-center gap-6 text-[11px] font-semibold tracking-wide">
            <Link href="/docs#security" className="text-[#64748B] hover:text-[#2563EB]">
              SECURITY
            </Link>
            <Link href="/docs#privacy" className="text-[#64748B] hover:text-[#2563EB]">
              PRIVACY
            </Link>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/25 bg-[#A3E635]/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#A3E635]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
              AI SYSTEMS WORKSPACE
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
