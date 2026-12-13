"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyNamesButton({ names }: { names: string[] }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="secondary"
      size="small"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(names.join("\n"));
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? "Copied" : "Copy names"}
    </Button>
  );
}
