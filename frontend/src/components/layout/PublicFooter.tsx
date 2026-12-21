import Link from "next/link";
import { Brand } from "@/components/ui/Brand";

export default function PublicFooter() {
  return (
    <footer className="w-full border-t border-[#292929] bg-[#080808]">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-[120px]">
        <div className="flex flex-col items-start justify-between gap-6 py-10 sm:flex-row sm:items-center">
          <Brand href="/" />
          <nav className="flex flex-wrap items-center gap-7 text-[12px] text-[#777777]">
            <Link href="/#product" className="transition-colors hover:text-[#F4F4F4]">
              Product
            </Link>
            <Link href="/features" className="transition-colors hover:text-[#F4F4F4]">
              Features
            </Link>
            <Link href="/how-it-works" className="transition-colors hover:text-[#F4F4F4]">
              How It Works
            </Link>
            <Link href="/docs" className="transition-colors hover:text-[#F4F4F4]">
              Documentation
            </Link>
            <Link href="/docs#api-reference" className="transition-colors hover:text-[#F4F4F4]">
              API
            </Link>
            <span className="text-[#555555]" title="Repository placeholder">
              GitHub
            </span>
          </nav>
        </div>
        <div className="flex flex-col items-start justify-between gap-3 border-t border-[#202020] py-5 sm:flex-row sm:items-center">
          <span className="text-[11px] text-[#777777]">
            © {new Date().getFullYear()} RetriveOs. All rights reserved.
          </span>
          <div className="flex items-center gap-6">
            <Link href="/docs#security" className="text-[11px] text-[#555555] hover:text-[#A2A2A2]">
              Security
            </Link>
            <Link href="/docs#privacy" className="text-[11px] text-[#555555] hover:text-[#A2A2A2]">
              Privacy
            </Link>
            <span className="font-mono text-[10px] tracking-[1px] text-[#777777]">
              AUTONOMOUS RAG ENGINEERING
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
