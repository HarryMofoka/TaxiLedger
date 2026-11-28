import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AVALANCHE_FUJI,
  encodeContributionMetadataHex,
  getBrowserEthereumProvider,
  TAXILEDGER_CONTRACT_ADDRESS,
  waitForFujiReceipt,
} from '../lib/avalanche';
import { OnChainReceiptSummary } from '../types/ledger';

export type WalletStatus = 'disconnected' | 'connecting' | 'connected' | 'wrong_network' | 'unavailable';

interface WalletContextValue {
  address: string | null;
  chainId: number | null;
  status: WalletStatus;
  hasProvider: boolean;
  isFuji: boolean;
  error: string | null;
  connect: () => Promise<boolean>;
  disconnect: () => void;
  switchToFuji: () => Promise<boolean>;
  submitContributionTx: (payload: {
    reference: string;
    operatorCode: string;
    amountZar: number;
    contributionType: string;
  }) => Promise<{ txHash: string; receipt: OnChainReceiptSummary }>;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasProvider, setHasProvider] = useState<boolean>(() => Boolean(getBrowserEthereumProvider()));

  const syncProviderState = useCallback(async () => {
    const provider = getBrowserEthereumProvider();
    setHasProvider(Boolean(provider));
    if (!provider) return;

    try {
      const [accountsRaw, chainHexRaw] = await Promise.all([
        provider.request({ method: 'eth_accounts' }),
        provider.request({ method: 'eth_chainId' }),
      ]);
      const accounts = Array.isArray(accountsRaw) ? (accountsRaw as string[]) : [];
      setAddress(accounts[0] ?? null);
      if (typeof chainHexRaw === 'string') {
        const parsed = parseInt(chainHexRaw, 16);
        setChainId(Number.isNaN(parsed) ? null : parsed);
      }
    } catch {
      // Silently ignore passive sync errors when wallet is locked
    }
  }, []);

  useEffect(() => {
    void syncProviderState();
    const provider = getBrowserEthereumProvider();
    if (!provider?.on) return;

    const handleAccountsChanged = (accs: unknown) => {
      const list = Array.isArray(accs) ? (accs as string[]) : [];
      setAddress(list[0] ?? null);
      setError(null);
    };

    const handleChainChanged = (hex: unknown) => {
      if (typeof hex === 'string') {
        const parsed = parseInt(hex, 16);
        setChainId(Number.isNaN(parsed) ? null : parsed);
      }
      setError(null);
    };

    provider.on('accountsChanged', handleAccountsChanged);
    provider.on('chainChanged', handleChainChanged);

    return () => {
      provider.removeListener?.('accountsChanged', handleAccountsChanged);
      provider.removeListener?.('chainChanged', handleChainChanged);
    };
  }, [syncProviderState]);

  const connect = useCallback(async (): Promise<boolean> => {
    setError(null);
    const provider = getBrowserEthereumProvider();
    setHasProvider(Boolean(provider));

    if (!provider) {
      setError(
        'No Web3 wallet detected. Install Core Wallet or MetaMask in your browser to connect to Avalanche Fuji.'
      );
      return false;
    }

    setIsConnecting(true);
    try {
      const accountsRaw = await provider.request({ method: 'eth_requestAccounts' });
      const accounts = Array.isArray(accountsRaw) ? (accountsRaw as string[]) : [];
      if (!accounts[0]) {
        setError('No account selected in wallet.');
        return false;
      }
      setAddress(accounts[0]);
      const chainHexRaw = await provider.request({ method: 'eth_chainId' });
      if (typeof chainHexRaw === 'string') {
        const parsed = parseInt(chainHexRaw, 16);
        setChainId(Number.isNaN(parsed) ? null : parsed);
      }
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Wallet connection request was rejected.';
      setError(message);
      return false;
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setError(null);
  }, []);

  const switchToFuji = useCallback(async (): Promise<boolean> => {
    setError(null);
    const provider = getBrowserEthereumProvider();
    if (!provider) {
      setError('Install Core Wallet or MetaMask to switch to Avalanche Fuji (Chain ID 43113).');
      return false;
    }

    try {
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: AVALANCHE_FUJI.chainIdHex }],
      });
      setChainId(AVALANCHE_FUJI.chainId);
      return true;
    } catch (switchErr: unknown) {
      const code = (switchErr as { code?: number })?.code;
      if (code === 4902) {
        try {
          await provider.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: AVALANCHE_FUJI.chainIdHex,
                chainName: AVALANCHE_FUJI.name,
                nativeCurrency: AVALANCHE_FUJI.nativeCurrency,
                rpcUrls: [AVALANCHE_FUJI.rpcUrl],
                blockExplorerUrls: [AVALANCHE_FUJI.explorerBaseUrl],
              },
            ],
          });
          setChainId(AVALANCHE_FUJI.chainId);
          return true;
        } catch (addErr) {
          setError(
            addErr instanceof Error
              ? addErr.message
              : 'Failed to add Avalanche Fuji network to wallet.'
          );
          return false;
        }
      }
      setError(
        switchErr instanceof Error
          ? switchErr.message
          : 'Network switch to Avalanche Fuji was cancelled.'
      );
      return false;
    }
  }, []);

  const submitContributionTx = useCallback(
    async (payload: {
      reference: string;
      operatorCode: string;
      amountZar: number;
      contributionType: string;
    }): Promise<{ txHash: string; receipt: OnChainReceiptSummary }> => {
      if (!TAXILEDGER_CONTRACT_ADDRESS) {
        throw new Error(
          'TaxiLedger smart contract is not yet deployed. Configure VITE_TAXILEDGER_CONTRACT_ADDRESS after Fuji deployment.'
        );
      }
      const provider = getBrowserEthereumProvider();
      if (!provider || !address) {
        throw new Error('Connect a real Web3 wallet before submitting an on-chain transaction.');
      }
      if (chainId !== AVALANCHE_FUJI.chainId) {
        throw new Error('Switch your wallet to Avalanche Fuji C-Chain (43113) before submitting.');
      }

      const data = encodeContributionMetadataHex(payload);
      const txHashRaw = await provider.request({
        method: 'eth_sendTransaction',
        params: [
          {
            from: address,
            to: TAXILEDGER_CONTRACT_ADDRESS,
            value: '0x0',
            data,
          },
        ],
      });

      if (typeof txHashRaw !== 'string' || !txHashRaw.startsWith('0x')) {
        throw new Error('Wallet did not return a valid transaction hash.');
      }

      const receipt = await waitForFujiReceipt(txHashRaw);
      return { txHash: txHashRaw, receipt };
    },
    [address, chainId]
  );

  const isFuji = chainId === AVALANCHE_FUJI.chainId;

  const status: WalletStatus = useMemo(() => {
    if (!hasProvider) return 'unavailable';
    if (isConnecting) return 'connecting';
    if (!address) return 'disconnected';
    if (!isFuji) return 'wrong_network';
    return 'connected';
  }, [address, hasProvider, isConnecting, isFuji]);

  const value = useMemo(
    () => ({
      address,
      chainId,
      status,
      hasProvider,
      isFuji,
      error,
      connect,
      disconnect,
      switchToFuji,
      submitContributionTx,
    }),
    [address, chainId, status, hasProvider, isFuji, error, connect, disconnect, switchToFuji, submitContributionTx]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error('useWallet must be used inside WalletProvider');
  }
  return ctx;
}
