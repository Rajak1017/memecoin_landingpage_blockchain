import { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/contexts/WalletContext";
import { Api, BackendConfig } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

export const Buy = () => {
  const { isConnected } = useWallet();
  const [cfg, setCfg] = useState<BackendConfig | null>(null);
  const [tokenInfo, setTokenInfo] = useState<{ logo: string; name: string; symbol: string; decimals: number } | null>(null);

  useEffect(() => {
    Api.config().then(setCfg).catch(() => setCfg(null));
    Api.tokenInfo().then(setTokenInfo).catch(() => setTokenInfo(null));
  }, []);

  const token = cfg?.tokenAddress || "0x";
  const chainId = cfg?.chainId ?? null;
  const isSepolia = chainId === 11155111;
  const etherscanBase = isSepolia ? "https://sepolia.etherscan.io" : "https://etherscan.io";
  const uniswapUrl = isSepolia
    ? `https://app.uniswap.org/swap?outputCurrency=${token}&chain=sepolia`
    : `https://app.uniswap.org/swap?outputCurrency=${token}`;

  const addToWallet = async () => {
    if (!window.ethereum || !cfg?.tokenAddress || !tokenInfo) return;
    try {
      await window.ethereum.request({
        method: "wallet_watchAsset",
        params: {
          type: "ERC20",
          options: {
            address: cfg.tokenAddress,
            symbol: tokenInfo.symbol,
            decimals: tokenInfo.decimals,
            image: tokenInfo.logo, // This will make the logo visible in the wallet
          },
        },
      });
      toast({ title: "Success", description: `${tokenInfo.symbol} added to wallet!` });
    } catch (error) {
      toast({ title: "Error", description: "Failed to add token to wallet" });
    }
  };

  return (
    <section id="buy" className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          {/* COSMIC Logo */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center overflow-hidden shadow-lg">
              <img 
                src="/coin_logo.png" 
                alt="COSMIC Logo" 
                className="w-16 h-16 object-cover"
              />
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-gradient-hero">Buy {tokenInfo?.name || 'COSMIC'}</span>
          </h2>
          <p className="text-muted-foreground">Purchase the token or add it to your wallet.</p>
        </div>

        <div className="card-cosmic p-6">
          <Tabs defaultValue="uniswap">
            <TabsList className="mb-4">
              <TabsTrigger value="uniswap">Uniswap</TabsTrigger>
              <TabsTrigger value="wallet">Add to Wallet</TabsTrigger>
              <TabsTrigger value="contract">Contract</TabsTrigger>
            </TabsList>

            <TabsContent value="uniswap" className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {isSepolia
                  ? "You are on Sepolia testnet. Use Uniswap (testnet) to swap."
                  : "Use Uniswap to buy the token."}
              </p>
              <a href={uniswapUrl} target="_blank" rel="noreferrer">
                <Button className="btn-hero w-full">Open Uniswap</Button>
              </a>
            </TabsContent>

            <TabsContent value="wallet" className="space-y-4">
              <p className="text-sm text-muted-foreground">Add the token to MetaMask.</p>
              {!tokenInfo ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                  <p className="text-sm text-muted-foreground">Loading token info...</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <Button onClick={addToWallet} className="btn-secondary-hero w-full">
                    Add {tokenInfo.symbol} to Wallet
                  </Button>
                  <div className="text-xs text-muted-foreground text-center">
                    Logo will be visible in your wallet
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="contract" className="space-y-2">
              <div className="text-sm break-all">
                <strong>Contract Address:</strong> {token}
              </div>
              <div className="text-sm break-all">
                <strong>Chain ID:</strong> {chainId || "Unknown"}
              </div>
              <div className="text-sm break-all">
                <strong>Network:</strong> {isSepolia ? "Sepolia Testnet" : "Ethereum Mainnet"}
              </div>
              <div className="pt-2">
                <a href={`${etherscanBase}/token/${token}`} target="_blank" rel="noreferrer">
                  <Button variant="outline" className="w-full">View on Etherscan</Button>
                </a>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  );
};


