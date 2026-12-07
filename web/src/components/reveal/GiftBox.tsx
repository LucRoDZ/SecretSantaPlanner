import { motion } from "framer-motion";

export interface GiftBoxProps {
  /** Gentle 2 degree sway while waiting. */
  sway?: boolean;
  /** Lid lifted (opening animation). */
  open?: boolean;
  className?: string;
}

/** Hand-drawn SVG gift: box, lid and ribbon bow. */
export function GiftBox({ sway = false, open = false, className }: GiftBoxProps) {
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 200 200"
      className={className}
      animate={sway ? { rotate: [-2, 2, -2] } : { rotate: 0 }}
      transition={sway ? { duration: 3, repeat: Infinity, ease: "easeInOut" } : { duration: 0 }}
    >
      <rect x="30" y="90" width="140" height="95" rx="8" fill="#e9e9ee" />
      <rect x="90" y="90" width="20" height="95" fill="#e0294b" />
      <motion.g
        animate={open ? { y: -46, rotate: -14 } : { y: 0, rotate: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        style={{ originX: "30px", originY: "90px" }}
      >
        <rect x="22" y="66" width="156" height="30" rx="8" fill="#dcdce2" />
        <rect x="90" y="66" width="20" height="30" fill="#e0294b" />
        <path d="M100 66 C70 28 40 48 62 66 Z" fill="#e0294b" />
        <path d="M100 66 C130 28 160 48 138 66 Z" fill="#e0294b" />
        <circle cx="100" cy="64" r="8" fill="#b81e3c" />
      </motion.g>
    </motion.svg>
  );
}
