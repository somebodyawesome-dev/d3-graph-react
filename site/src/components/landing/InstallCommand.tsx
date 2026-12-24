import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

const COMMAND = "npm install d3-graph-react";

export default function InstallCommand() {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(COMMAND).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      // permission denied: the command stays visible to copy by hand
      () => {}
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy "${COMMAND}"`}
        className="dgr-btn dgr-btn--quiet gap-4 font-mono !text-[0.85rem] !font-normal"
      >
        {COMMAND}
        {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
      </button>
      <span role="status" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
}
