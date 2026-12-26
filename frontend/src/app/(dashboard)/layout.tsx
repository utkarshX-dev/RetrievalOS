import { Suspense } from "react";

export default function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#080B12] font-mono text-[11px] tracking-[1px] text-[#64748B]">
          LOADING WORKSPACE...
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
