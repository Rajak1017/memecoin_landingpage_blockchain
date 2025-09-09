import { useEffect, useMemo, useState } from "react";
import { Button } from "./button";
import { Copy, ExternalLink, Wallet } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Api } from "@/lib/api";

interface WalletConnectProps { className?: string; onAddressChange?: (address: string) => void }

export const WalletConnect = ({ className, onAddressChange }: WalletConnectProps) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState("");
  const [chainId, setChainId] = useState<number | null>(null);
  const [wcProvider, setWcProvider] = useState<any>(null);

  useEffect(() => {
    onAddressChange?.(address);
  }, [address]);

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
        toast({ title: "Wallet Connected", description: accounts[0] });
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
        toast({ title: "Wallet Connected", description: accounts[0] });
      } catch (_e) {
        // If injected connect fails, fallback to WalletConnect
        await tryWalletConnect();
      }
    } catch (e) {
      toast({ title: "Connection failed", description: (e as Error).message });
    } finally {
      setIsConnecting(false);
    }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    toast({
      title: "Address Copied",
      description: "Wallet address copied to clipboard",
    });
  };

  const disconnectWallet = () => {
    setIsConnected(false);
    setAddress("");
    try { wcProvider?.disconnect?.(); } catch {}
    toast({
      title: "Wallet Disconnected",
      description: "Your wallet has been disconnected",
    });
  };

  if (isConnected) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="flex items-center gap-2 bg-success/20 text-success border border-success/30 rounded-full px-4 py-2">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
          <span className="text-sm font-medium">
            {address.slice(0, 6)}...{address.slice(-4)}
          </span>
          <button
            onClick={copyAddress}
            className="p-1 hover:bg-success/20 rounded transition-colors"
          >
            <Copy className="w-3 h-3" />
          </button>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={disconnectWallet}
          className="text-muted-foreground hover:text-foreground"
        >
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <Button
      onClick={connectWallet}
      disabled={isConnecting}
      className={`btn-hero ${className}`}
    >
      {isConnecting ? (
        <>
          <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
          Connecting...
        </>
      ) : (
        <>
          <Wallet className="w-4 h-4 mr-2" />
          Connect Wallet
        </>
      )}
    </Button>
  );
};