"use client";

import { useFormStatus } from "react-dom";

export function PendingButton({
  idle,
  pending,
  className,
}: {
  idle: string;
  pending: string;
  className?: string;
}) {
  const status = useFormStatus();

  return (
    <button className={className} type="submit" disabled={status.pending} aria-busy={status.pending}>
      {status.pending ? pending : idle}
    </button>
  );
}
