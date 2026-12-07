"use client";

import { UnexpectedError } from "@/components/errors/UnexpectedError";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <UnexpectedError reset={reset} />;
}
