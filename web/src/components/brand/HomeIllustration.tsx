import { t } from "@/lib/i18n";

/** Decorative hand-drawn gift tag, tilted, with its red string leaving the frame. */
export function HomeIllustration() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="h-auto w-full max-w-[320px]"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M-10 20C40 10 70 70 118 62"
        stroke="var(--color-accent)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g transform="rotate(-6 160 130)">
        <path
          d="M110 50h100l24 24v138a6 6 0 0 1-6 6H96a6 6 0 0 1-6-6V74z"
          stroke="var(--color-text)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="160" cy="76" r="7" stroke="var(--color-text)" strokeWidth="2" />
        <path
          d="M118 62C135 60 150 70 160 76"
          stroke="var(--color-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <text
          x="162"
          y="160"
          textAnchor="middle"
          fill="var(--color-text)"
          fontSize="30"
          className="font-voice"
        >
          {t("home.illustrationTag")}
        </text>
      </g>
    </svg>
  );
}
