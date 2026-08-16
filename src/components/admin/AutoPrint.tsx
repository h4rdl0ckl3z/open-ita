"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

/**
 * Auto-opens the browser print dialog shortly after mount so the printable
 * audit-log report (`/admin/audit-logs/export`) becomes a one-click
 * "บันทึกเป็น PDF". Also renders a manual print button for when the browser
 * blocks auto-popups. Nothing is downloaded server-side — the browser's
 * print-to-PDF produces the evidence file.
 */
export function AutoPrint({ label }: { label: string }) {
  useEffect(() => {
    const id = window.setTimeout(() => window.print(), 700);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <Button type="button" size="sm" onClick={() => window.print()}>
      <Printer data-icon="inline-start" aria-hidden />
      {label}
    </Button>
  );
}
