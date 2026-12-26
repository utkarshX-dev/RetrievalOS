import Link from "next/link";

export function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M13 2L24 8.2L13 14.4L2 8.2L13 2Z" fill="#FFFFFF" />
      <path
        d="M2 13L13 19.2L24 13M2 17.8L13 24L24 17.8"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function Brand({
  href = "/",
  size = "default",
}: {
  href?: string;
  size?: "default" | "sm";
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center font-bold text-[#FFFFFF] transition-transform active:translate-y-[1px] ${
        size === "sm"
          ? "gap-2 text-[16px] leading-[22px] tracking-[-0.5px]"
          : "gap-[9px] text-[22px] leading-[29px] tracking-[-0.9px]"
      }`}
    >
      <span className="inline-flex items-center justify-center transition-transform duration-150 group-hover:-rotate-6 group-hover:scale-105">
        <BrandMark size={size === "sm" ? 19 : 25} />
      </span>
      <span>
        Retrive<span className="text-[var(--accent)]">Os</span>
      </span>
    </Link>
  );
}
