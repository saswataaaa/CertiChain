import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyToClipboard } from "../utils/format";
export default function CopyButton({ text, label = "Copy" }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (await copyToClipboard(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <button type="button" className="copy-btn" onClick={handleCopy} aria-label={`${label}: ${text}`}>
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}
