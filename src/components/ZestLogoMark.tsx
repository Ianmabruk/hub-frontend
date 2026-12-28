import { cn } from "@/utils/cn";

export function ZestLogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id="zestGrad" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#F5A623" />
          <stop offset="100%" stopColor="#E59412" />
        </linearGradient>
      </defs>
      <path
        d="M16 2C10.477 2 6 6.477 6 12c0 1.328 0.261 2.59 0.735 3.695L6.2 18.8l2.8 2.8c1.105 0.475 2.367 0.735 3.695 0.735h0c5.523 0 10-4.477 10-10C26 6.477 21.523 2 16 2Z"
        fill="url(#zestGrad)"
      />
      <circle cx="16" cy="11.5" r="3.2" fill="#FFFFFF" fillOpacity="0.95" />
      <circle cx="16" cy="11.5" r="1.1" fill="#F5A623" />
      <path
        d="M16 8.3l-2.1 3.2M16 8.3l2.1 3.2M12.9 11.5l3.1 2.1M19.1 11.5l-3.1 2.1"
        stroke="#E59412"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}
