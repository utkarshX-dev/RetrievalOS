import Link from "next/link";
import { Brand } from "@/components/ui/Brand";

export default function PublicFooter() {
  return (
    <footer className="w-full border-t-2 border-[#2E2E2E] bg-[#080808]">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-[104px]">
        <div className="flex flex-col items-start justify-between gap-6 py-10 sm:flex-row sm:items-center">
          <Brand href="/" />
          <nav className="flex flex-wrap items-center gap-6 font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#8F8F8F]">
            <Link href="/#product" className="transition-colors hover:text-[#FFE600]">
              Product
            </Link>
            <Link href="/#promo" className="transition-colors hover:text-[#FFE600]">
              Promo
            </Link>
            <Link href="/features" className="transition-colors hover:text-[#FFE600]">
              Features
            </Link>
            <Link href="/how-it-works" className="transition-colors hover:text-[#FFE600]">
              How It Works
            </Link>
            <Link href="/docs" className="transition-colors hover:text-[#FFE600]">
              Docs
            </Link>
            <Link href="/docs#api-reference" className="transition-colors hover:text-[#FFE600]">
              API
            </Link>
          </nav>
        </div>
        <div className="flex flex-col items-start justify-between gap-3 border-t-2 border-[#202020] py-5 sm:flex-row sm:items-center">
          <span className="font-mono text-[11px] text-[#7F7F7F]">
            © 2026 RETRIVEOS. ALL RIGHTS RESERVED.
          </span>
          <div className="flex items-center gap-6 font-mono text-[11px]">
            <Link href="/docs#security" className="text-[#7F7F7F] hover:text-[#FFE600]">
              SECURITY
            </Link>
            <Link href="/docs#privacy" className="text-[#7F7F7F] hover:text-[#FFE600]">
              PRIVACY
            </Link>
            <span className="inline-flex items-center gap-1.5 bg-[#FFE600] px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] text-[#080808]">
              AUTONOMOUS RAG
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
