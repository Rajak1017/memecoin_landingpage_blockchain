import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Api } from '@/lib/api';

interface WalletContextType {
  isConnected: boolean;
  address: string;
  chainId: number | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  isConnecting: boolean;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

interface WalletProviderProps {
  children: ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState("");
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [wcProvider, setWcProvider] = useState<any>(null);

  const connectWallet = async () => {
    try {
      setIsConnecting(true);
      const cfg = await Api.config();

      const injected = (window as any).ethereum;
      let injectedProvider: any = null;
      if (injected?.providers?.length) {
        const metamask = injected.providers.find((p: any) => p && p.isMetaMask);
        injectedProvider = metamask ?? injected.providers[0];
      } else if (injected?.isMetaMask) {
        injectedProvider = injected;
      }

      const tryWalletConnect = async () => {
        const { default: EthereumProvider } = await import("@walletconnect/ethereum-provider");
        const provider = await EthereumProvider.init({
          projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || "demo",
          chains: cfg.chainId ? [cfg.chainId] : [],
          showQrModal: true
        });
        await provider.enable();
        setWcProvider(provider);
        const accounts = provider.accounts as string[];
        const cid = Number(provider.chainId);
        setChainId(cid || null);
        setIsConnected(true);
        setAddress(accounts[0]);
      };

      if (!injectedProvider) {
        await tryWalletConnect();
        return;
      }

      try {
        const accounts: string[] = await injectedProvider.request({ method: 'eth_requestAccounts' });
        const currentChainHex = await injectedProvider.request({ method: 'eth_chainId' });
        const parsed = typeof currentChainHex === 'string' ? Number.parseInt(currentChainHex, 16) : Number(currentChainHex);
        if (cfg.chainId && parsed !== cfg.chainId) {
          try {
            await injectedProvider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: `0x${cfg.chainId.toString(16)}` }] });
          } catch {}
        }
        setChainId(parsed || null);
        setIsConnected(true);
        setAddress(accounts[0]);
      } catch (_e) {
        // If injected connect fails, fallback to WalletConnect
        await tryWalletConnect();
      }
    } catch (e) {
      console.error('Wallet connection failed:', e);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setIsConnected(false);
    setAddress("");
    setChainId(null);
    try { 
      wcProvider?.disconnect?.(); 
    } catch {}
    setWcProvider(null);
  };

  // Check for existing connection on mount
  useEffect(() => {
    const checkExistingConnection = async () => {
      if ((window as any).ethereum) {
        try {
          const accounts = await (window as any).ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            const currentChainHex = await (window as any).ethereum.request({ method: 'eth_chainId' });
            const parsed = typeof currentChainHex === 'string' ? Number.parseInt(currentChainHex, 16) : Number(currentChainHex);
            setChainId(parsed || null);
            setIsConnected(true);
            setAddress(accounts[0]);
          }
        } catch (e) {
          console.error('Failed to check existing connection:', e);
        }
      }
    };

    checkExistingConnection();
  }, []);

  const value: WalletContextType = {
    isConnected,
    address,
    chainId,
    connectWallet,
    disconnectWallet,
    isConnecting,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};
