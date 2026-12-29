import type { SVGProps } from "react";
import { motion } from "framer-motion";

type IconProps = SVGProps<SVGSVGElement>;

export function DriversHubMark({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 72 84"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M36 78S8 48.8 8 31.7a28 28 0 1 1 56 0C64 48.8 36 78 36 78Z"
        fill="#F5A623"
        stroke="#111315"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="36" cy="31" r="16" fill="#FFF8E9" stroke="#111315" strokeWidth="3" />
      <motion.g
        initial={{ opacity: 0, scale: 0.65, rotate: -18 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        style={{ transformOrigin: "36px 31px" }}
      >
        <path d="M36 15v32M20 31h32M25 20l22 22M47 20 25 42" stroke="#F5A623" strokeWidth="3" />
      </motion.g>
      <path d="M27 54h18l4 5v8H23v-8l4-5Z" fill="#111315" />
      <path d="M29 56h14l2 4H27l2-4Z" fill="#DCE8EF" />
      <circle cx="29" cy="67" r="2" fill="#111315" />
      <circle cx="43" cy="67" r="2" fill="#111315" />
    </svg>
  );
}

export function TaxiSprite({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 96 58"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M19 11h58a9 9 0 0 1 9 9v28H10V20a9 9 0 0 1 9-9Z" fill="#F5B82E" />
      <path d="M23 15h50l8 13H15l8-13Z" fill="#D9E7ED" stroke="#111315" strokeWidth="2" />
      <path d="M15 31h66v14H15V31Z" fill="#F5B82E" />
      <path d="M8 24h8v20H8a4 4 0 0 1-4-4V28a4 4 0 0 1 4-4ZM80 24h8a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-8V24Z" fill="#111315" />
      <path d="M35 10V5h26v8H35v-3Z" fill="#111315" />
      <path d="M40 7h16v3H40V7Z" fill="#F5A623" />
      <path d="M15 45h66" stroke="#111315" strokeWidth="2" />
      <circle cx="23" cy="46" r="6" fill="#111315" />
      <circle cx="73" cy="46" r="6" fill="#111315" />
      <circle cx="23" cy="46" r="2" fill="#D9DCE3" />
      <circle cx="73" cy="46" r="2" fill="#D9DCE3" />
    </svg>
  );
}

export function DriverCarScene({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 360 270"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M34 224c20-48 61-72 139-72s130 24 153 72c-37 26-82 38-145 38-59 0-108-13-147-38Z" fill="#E7F2E9" />
      <path d="M64 175h38l17-36a24 24 0 0 1 22-14h83a25 25 0 0 1 22 14l17 36h18a18 18 0 0 1 18 18v24H47v-24a18 18 0 0 1 17-18Z" fill="#F5B82E" stroke="#111315" strokeWidth="4" strokeLinejoin="round" />
      <path d="m128 169 13-27a12 12 0 0 1 11-7h72a12 12 0 0 1 11 7l13 27H128Z" fill="#26394A" />
      <path d="M51 185h250M176 136v33" stroke="#111315" strokeWidth="3" />
      <rect x="167" y="126" width="38" height="9" rx="3" fill="#111315" />
      <circle cx="93" cy="211" r="17" fill="#111315" />
      <circle cx="259" cy="211" r="17" fill="#111315" />
      <circle cx="93" cy="211" r="7" fill="#F3F4F6" />
      <circle cx="259" cy="211" r="7" fill="#F3F4F6" />
      <path d="M73 174h21" stroke="#FFF4CE" strokeWidth="6" strokeLinecap="round" />
      <path d="M282 174h14" stroke="#FFF4CE" strokeWidth="6" strokeLinecap="round" />
      <path d="M46 111c2-24 23-38 49-36 17 2 28 14 29 30l-7 32-64-4-7-22Z" fill="#26394A" />
      <path d="M61 114c1-21 13-34 29-34 17 0 29 14 29 32v34c0 20-13 34-30 34s-29-14-29-34v-32Z" fill="#C77D50" />
      <path d="M57 115c4-26 16-43 37-43 13 0 25 8 31 22-17-1-30-9-39-19-4 18-14 30-29 40Z" fill="#152331" />
      <path d="M76 121h1m27 0h1" stroke="#111315" strokeWidth="5" strokeLinecap="round" />
      <path d="M83 139c5 5 12 5 17 0" stroke="#7C3D32" strokeWidth="3" strokeLinecap="round" />
      <path d="M61 156c-17 5-28 18-32 40l-5 34h74l-2-42c-1-18-15-32-35-32Z" fill="#26394A" />
      <path d="M55 158c-15 5-25 16-28 31l-9-21c-4-9 0-21 9-25 9-4 19 1 22 10l6 5Z" fill="#C77D50" />
      <path d="m21 167-12-5m13 13-13 1m17-21-7-11" stroke="#C77D50" strokeWidth="6" strokeLinecap="round" />
      <path d="M63 159v68" stroke="#F5A623" strokeWidth="4" />
    </svg>
  );
}

export function RideCarArt({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 120 64" fill="none" aria-hidden="true" className={className} {...props}>
      <path d="M16 40h8l8-18c2-5 7-8 12-8h32c6 0 10 3 13 8l8 18h6v12H12V40h4Z" fill="#FFF" stroke="#111315" strokeWidth="3" strokeLinejoin="round" />
      <path d="m37 20-7 16h58l-7-16a8 8 0 0 0-7-4H44a8 8 0 0 0-7 4Z" fill="#DCE8EF" stroke="#111315" strokeWidth="2" />
      <circle cx="33" cy="50" r="8" fill="#111315" />
      <circle cx="87" cy="50" r="8" fill="#111315" />
      <circle cx="33" cy="50" r="3" fill="#FFF" />
      <circle cx="87" cy="50" r="3" fill="#FFF" />
      <path d="M14 39h11m75 0h7" stroke="#F5A623" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function ParcelBoxArt({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className} {...props}>
      <path d="m7 18 25-12 25 12v30L32 60 7 48V18Z" fill="#C99A62" stroke="#704D2C" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M7 18 32 30l25-12M32 30v30" stroke="#704D2C" strokeWidth="2.5" />
      <path d="m25 9 25 12v12L25 21V9Z" fill="#F1D4A8" />
      <path d="M27 12v11" stroke="#B77D42" strokeWidth="3" />
    </svg>
  );
}

export function GoogleGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M21.6 12.23c0-.72-.06-1.25-.2-1.8H12v3.27h5.5a4.73 4.73 0 0 1-2.04 3.1v2.13h3.3c1.93-1.78 2.84-4.4 2.84-6.7Z" fill="#4285F4" />
      <path d="M12 22c2.73 0 5.02-.9 6.7-2.45l-3.3-2.57c-.9.6-2.04.95-3.4.95-2.62 0-4.84-1.77-5.64-4.16H2.95v2.64A10.12 10.12 0 0 0 12 22Z" fill="#34A853" />
      <path d="M6.36 13.77a6.08 6.08 0 0 1 0-3.54V7.59H2.95a10.12 10.12 0 0 0 0 8.82l3.41-2.64Z" fill="#FBBC05" />
      <path d="M12 6.07c1.5 0 2.85.52 3.91 1.54l2.93-2.93C17.01 3.03 14.73 2 12 2a10.12 10.12 0 0 0-9.05 5.59l3.41 2.64C7.16 7.84 9.38 6.07 12 6.07Z" fill="#EA4335" />
    </svg>
  );
}

export function FacebookGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.79-4.66 4.52-4.66 1.31 0 2.68.23 2.68.23v2.95h-1.51c-1.49 0-1.95.92-1.95 1.87V12h3.32l-.53 3.47h-2.79v8.38A12 12 0 0 0 24 12Z" fill="#1877F2" />
    </svg>
  );
}

export function AppleGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M16.37 12.53c.02 2.24 1.97 2.99 1.99 3-.02.05-.31 1.06-1.02 2.1-.62.9-1.27 1.8-2.28 1.82-.99.02-1.31-.59-2.45-.59-1.14 0-1.5.57-2.43.61-.97.04-1.71-.97-2.33-1.86-1.27-1.84-2.24-5.2-.94-7.47.65-1.13 1.82-1.85 3.09-1.87.96-.02 1.87.65 2.46.65.59 0 1.7-.81 2.87-.69.49.02 1.87.2 2.75 1.49-.07.04-1.64.96-1.63 2.81ZM14.48 6.99c.52-.63.87-1.5.77-2.37-.75.03-1.66.5-2.19 1.12-.48.55-.9 1.43-.78 2.28.83.06 1.68-.42 2.2-1.03Z" />
    </svg>
  );
}
