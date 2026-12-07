// Shares wallet state (address, network) with every component.
// All real wallet work is done in src/utils/blockchain.js.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  connectWallet,
  disconnectWallet,
  switchWalletAccount,
  getWalletAddress,
  getNetworkInfo,
  isWalletInstalled,
  subscribeToWalletEvents,
  getContractStatus,
  describeBlockchainError,
} from "../utils/blockchain";

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const [address, setAddress] = useState(null);
  const [network, setNetwork] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);
  const installed = isWalletInstalled();
  const contract = getContractStatus();

  const refresh = useCallback(async () => {
    setAddress(await getWalletAddress());
    try {
      setNetwork(await getNetworkInfo());
    } catch {
      setNetwork(null);
    }
  }, []);

  // Restore an existing connection and listen for changes in MetaMask.
  useEffect(() => {
    if (!installed) return undefined;
    refresh();
    return subscribeToWalletEvents({
      onAccountsChanged: refresh,
      onChainChanged: refresh,
    });
  }, [installed, refresh]);

  const connect = useCallback(async () => {
    setConnecting(true);
    setError(null);
    try {
      await connectWallet();
      await refresh();
    } catch (err) {
      setError(describeBlockchainError(err));
    } finally {
      setConnecting(false);
    }
  }, [refresh]);

  const switchAccount = useCallback(async () => {
    setError(null);
    try {
      await switchWalletAccount();
      await refresh();
    } catch (err) {
      setError(describeBlockchainError(err));
    }
  }, [refresh]);

  const disconnect = useCallback(() => {
    disconnectWallet();
    setAddress(null);
    setError(null);
  }, []);

  const value = useMemo(
    () => ({
      installed,
      address,
      network,
      connecting,
      error,
      contract,
      connect,
      disconnect,
      switchAccount,
      clearError: () => setError(null),
    }),
    [installed, address, network, connecting, error, contract, connect, disconnect, switchAccount]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside <WalletProvider>");
  return ctx;
}
