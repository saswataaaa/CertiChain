import { useEffect, useRef, useState } from "react";
import { ChevronDown, Copy, LogOut, UserRoundCog, Wallet } from "lucide-react";
import { useWallet } from "../context/WalletContext";
import { shortenAddress, copyToClipboard } from "../utils/format";
import LoadingSpinner from "./LoadingSpinner";
export default function WalletButton() {
  const { installed, address, network, connecting, error, connect, disconnect, switchAccount, clearError } =
    useWallet();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => wrapRef.current && !wrapRef.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!installed) {
    return (
      <a className="btn btn-navy" href="https://metamask.io/download/" target="_blank" rel="noreferrer">
        <Wallet size={17} aria-hidden="true" /> Install MetaMask
      </a>
    );
  }

  if (!address) {
    return (
      <div className="wallet" ref={wrapRef}>
        <button type="button" className="btn btn-navy" onClick={connect} disabled={connecting}>
          {connecting ? <LoadingSpinner size={16} label="Waiting for MetaMask" /> : (
            <>
              <Wallet size={17} aria-hidden="true" /> Connect Wallet
            </>
          )}
        </button>
        {error && (
          <div className="wallet-popover" role="alert">
            <strong>{error.title}</strong>
            <p>{error.message}</p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearError}>
              Dismiss
            </button>
          </div>
        )}
      </div>
    );
  }

  const wrongNetwork = network && network.available && !network.isCorrectNetwork;

  async function handleCopy() {
    if (await copyToClipboard(address)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }

  return (
    <div className="wallet" ref={wrapRef}>
      <button
        type="button"
        className="wallet-pill"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className={`dot ${wrongNetwork ? "dot-amber" : "dot-green"}`} aria-hidden="true" />
        <span className="mono">{shortenAddress(address)}</span>
        <ChevronDown size={15} aria-hidden="true" />
      </button>

      {open && (
        <div className="wallet-menu" role="menu">
          <div className="wallet-menu-head">
            <span className="wallet-menu-label">Connected account</span>
            <span className="mono wallet-menu-address">{address}</span>
            <span className={`wallet-net ${wrongNetwork ? "is-wrong" : ""}`}>
              {network?.chainId != null
                ? wrongNetwork
                  ? `Wrong network (chain ${network.chainId}). Expected ${network.expectedChainId ?? "not set"}.`
                  : network.expectedChainId != null
                  ? `${network.expectedName} - chain ${network.chainId}`
                  : `Chain ${network.chainId} - expected chain not configured yet`
                : "Network unknown"}
            </span>
          </div>
          <button type="button" role="menuitem" onClick={handleCopy}>
            <Copy size={16} aria-hidden="true" /> {copied ? "Address copied" : "Copy address"}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              switchAccount();
            }}
          >
            <UserRoundCog size={16} aria-hidden="true" /> Switch account
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              disconnect();
            }}
          >
            <LogOut size={16} aria-hidden="true" /> Disconnect
          </button>
          <p className="wallet-menu-note">
            Disconnect hides your wallet on this site. To fully revoke access, use MetaMask &gt; Connected sites.
          </p>
        </div>
      )}
    </div>
  );
}
