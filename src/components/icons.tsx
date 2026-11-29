/**
 * Hand-built icon set standing in for the Figma file's actual icon assets
 * (vuesax "bulk" icon pack, Tabler icons, and a couple of bespoke marks).
 *
 * This environment's network proxy blocks direct requests to figma.com, so
 * the real exported SVGs referenced by the design (e.g.
 * https://www.figma.com/api/mcp/asset/...) can't be downloaded — only the
 * Figma MCP tool calls themselves succeed, not raw fetches of the asset
 * URLs they return. These are redrawn by eye against the Figma screenshots
 * to match silhouette, proportions and duotone fill style as closely as
 * possible. Swap in the real exports if they're ever supplied as files.
 */
import * as React from "react";

type IconProps = React.SVGProps<SVGSVGElement>;

/** vuesax/bulk/sms — email field icon */
export function MailIcon(props: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M1.667 6.333c0-1.473 1.194-2.666 2.666-2.666h11.334c1.472 0 2.666 1.193 2.666 2.666v7.334c0 1.472-1.194 2.666-2.666 2.666H4.333c-1.472 0-2.666-1.194-2.666-2.666V6.333Z"
        fill="currentColor"
        fillOpacity="0.35"
      />
      <path
        d="m2.5 6.25 6.158 4.313a2.5 2.5 0 0 0 2.684 0L17.5 6.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** vuesax/bulk/lock — password field icon */
export function LockIcon(props: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M3.333 9.167c0-.92.747-1.667 1.667-1.667h10c.92 0 1.667.746 1.667 1.667v6.666c0 .92-.746 1.667-1.667 1.667H5c-.92 0-1.667-.746-1.667-1.667V9.167Z"
        fill="currentColor"
        fillOpacity="0.35"
      />
      <path
        d="M6.25 7.5V6.25a3.75 3.75 0 1 1 7.5 0V7.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="10" cy="12.083" r="1.25" fill="currentColor" />
    </svg>
  );
}

/** vuesax/bulk/eye-slash — "hide password" state (password currently masked) */
export function EyeSlashIcon(props: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M8.183 8.183a2.5 2.5 0 0 0 3.634 3.634"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.73 5.342A8.3 8.3 0 0 0 10 4.917c-4.583 0-7.5 5.083-7.5 5.083a13.84 13.84 0 0 0 2.567 3.1M6.95 15.098A8 8 0 0 0 10 15.083c4.583 0 7.5-5.083 7.5-5.083a13.78 13.78 0 0 0-1.89-2.52"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M2.5 2.5 17.5 17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** vuesax/bulk/frame (eye) — "show password" state (password currently visible) */
export function EyeIcon(props: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M2.5 10s2.917-5.083 7.5-5.083S17.5 10 17.5 10s-2.917 5.083-7.5 5.083S2.5 10 2.5 10Z"
        fill="currentColor"
        fillOpacity="0.35"
      />
      <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** tabler:alert-circle — inline field-error icon */
export function AlertCircleIcon(props: IconProps) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
      <circle cx="8" cy="8" r="6.333" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 5.333V8.667" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="8" cy="11" r="0.75" fill="currentColor" />
    </svg>
  );
}

/** check mark used inside the checked Checkbox */
export function CheckIcon(props: IconProps) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" {...props}>
      <path
        d="M2.917 7.292 5.542 9.917l5.541-5.834"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** vuesax/bold/info-circle — Error (lighter/large) + Warning + Information alert icon */
export function InfoCircleIcon(props: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M10 1.667c-4.595 0-8.333 3.738-8.333 8.333 0 4.595 3.738 8.333 8.333 8.333 4.595 0 8.333-3.738 8.333-8.333 0-4.595-3.738-8.333-8.333-8.333Zm.833 12.5a.833.833 0 1 1-1.666 0V9.583a.833.833 0 1 1 1.666 0v4.584Zm-.833-6.459a1.042 1.042 0 1 1 0-2.083 1.042 1.042 0 0 1 0 2.083Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** vuesax/bold/danger — Error + Stroke + Small alert icon */
export function DangerIcon(props: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M8.995 2.343 2.102 14.167a1.818 1.818 0 0 0 1.575 2.727h13.786a1.818 1.818 0 0 0 1.575-2.727L12.145 2.343a1.818 1.818 0 0 0-3.15 0ZM10 7.083a.833.833 0 0 1 .833.834v3.333a.833.833 0 1 1-1.666 0V7.917A.833.833 0 0 1 10 7.083Zm.833 6.25a.833.833 0 1 1-1.666 0 .833.833 0 0 1 1.666 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** vuesax/bold/star — Feature alert icon */
export function StarIcon(props: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="m10 1.667 2.455 4.975 5.49.8-3.973 3.871.938 5.47L10 14.142l-4.91 2.641.938-5.47-3.973-3.87 5.49-.801L10 1.667Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** vuesax/linear/export — alert action-link icon ("Upgrade") */
export function ExportIcon(props: IconProps) {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M9.167 11.667 17.5 3.333M17.5 3.333h-5.833M17.5 3.333v5.833M15.833 10.833v3.334c0 1.414 0 2.12-.439 2.56-.438.439-1.145.439-2.56.439H6.667c-1.414 0-2.121 0-2.56-.44-.44-.438-.44-1.145-.44-2.56V7.5c0-1.414 0-2.121.44-2.56.439-.44 1.146-.44 2.56-.44H10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** vuesax/bold/tick-circle — success toast icon */
export function TickCircleIcon(props: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="M10 1.667c-4.595 0-8.333 3.738-8.333 8.333 0 4.595 3.738 8.333 8.333 8.333 4.595 0 8.333-3.738 8.333-8.333 0-4.595-3.738-8.333-8.333-8.333Zm3.866 6.517-4.383 4.383a.828.828 0 0 1-1.175 0l-2.175-2.175a.833.833 0 1 1 1.179-1.179l1.587 1.588 3.796-3.796a.833.833 0 0 1 1.179 1.179h-.008Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** close ("x") icon used on the dismissible toast */
export function CloseIcon(props: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      <path
        d="m5 5 10 10M15 5 5 15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * MIQAT wordmark. The Figma file exports this as a flattened PNG/SVG
 * ("Logo / state=Onboarding") that this sandbox can't download (see note
 * above) — redrawn as a styled text lockup matching the brand color and
 * proportions seen in the design screenshots instead of a raster image.
 */
export function MiqatLogo({ className }: { className?: string }) {
  return (
    <div className={className ?? "flex flex-col items-center gap-0.5 text-[var(--color-brand-500)]"}>
      <span className="font-serif text-xl leading-none" dir="rtl">
        ميقات
      </span>
      <span className="text-sm font-semibold tracking-[0.3em]">MIQAT</span>
    </div>
  );
}
