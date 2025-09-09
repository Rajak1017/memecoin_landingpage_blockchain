import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AddressPill } from "@/components/ui/address-pill";
import { Rocket, Zap, Users, TrendingUp, Gift, Target } from "lucide-react";
import { Api } from "@/lib/api";
import { CosmicLogo } from "@/components/ui/cosmic-logo";
import heroImage from "@/assets/hero-cosmic.jpg";

export const Hero = () => {
  const [tokenInfo, setTokenInfo] = useState<any>(null);
  const [airdropInfo, setAirdropInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        setLoading(true);
        const [token, airdrop] = await Promise.all([
          Api.tokenInfo(),
          Api.airdropInfo()
        ]);
        setTokenInfo(token);
        setAirdropInfo(airdrop);
      } catch (error) {
        console.error("Failed to fetch hero data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHeroData();
  }, []);

  const formatAmount = (amountWei: string, decimals: number): string => {
    try {
      const d = BigInt(10) ** BigInt(decimals);
      const n = BigInt(amountWei);
      const whole = n / d;
      return Number(whole).toLocaleString();
    } catch {
      return "0";
    }
  };

  const totalSupply = tokenInfo ? formatAmount(tokenInfo.totalSupply, tokenInfo.decimals) : "0";
  const totalClaimed = airdropInfo?.firstCount || 0;
  const totalEligible = airdropInfo?.firstCap || 200;
  const claimPercentage = totalEligible > 0 ? Math.round((totalClaimed / totalEligible) * 100) : 0;
  const tokenAddress = tokenInfo?.address || "0x0000000000000000000000000000000000000000";
  const chainId = airdropInfo?.chainId || 11155111;
  const etherscanBase = chainId === 11155111 ? "https://sepolia.etherscan.io" : "https://etherscan.io";

  return (
    <section id="hero" className="cosmic-bg min-h-screen flex items-center justify-center px-4 pt-20">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        {/* Left Content */}
        <div className="text-center lg:text-left space-y-8 animate-bounce-in">
          {/* COSMIC Logo and Welcome Text */}
          <div className="flex justify-center lg:justify-start items-center space-x-3 mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center overflow-hidden shadow-lg">
              <img 
                src="/coin_logo.png" 
                alt="COSMIC Logo" 
                className="w-16 h-16 object-cover"
              />
            </div>
            <span className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight text-gradient-hero">Welcome to</span>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
              <span className="text-gradient-hero">COSMIC COIN</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl">
              🚀 The ultimate memecoin taking you to the moon and beyond! 
              Join our cosmic adventure and claim your free airdrop now.
            </p>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <a href="#claim">
              <Button className="btn-hero text-lg px-8 py-6">
                <Zap className="w-5 h-5 mr-2" />
                Claim Airdrop
              </Button>
            </a>
            <a href="#buy">
              <Button className="btn-secondary-hero text-lg px-8 py-6">
                <TrendingUp className="w-5 h-5 mr-2" />
                Buy Now
              </Button>
            </a>
          </div>

          {/* Contract Address */}
          <div className="flex justify-center lg:justify-start">
            <AddressPill 
              address={tokenAddress}
              label="Contract"
              explorerUrl={etherscanBase}
              className="text-sm"
            />
          </div>

          {/* Real Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0">
            <div className="text-center">
              <div className="text-2xl font-bold text-gradient-accent">
                {loading ? "..." : `${totalClaimed}+`}
              </div>
              <div className="text-sm text-muted-foreground">Claimed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gradient-accent">
                {loading ? "..." : `${claimPercentage}%`}
              </div>
              <div className="text-sm text-muted-foreground">Progress</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gradient-accent">
                {loading ? "..." : totalSupply}
              </div>
              <div className="text-sm text-muted-foreground">Total Supply</div>
            </div>
          </div>

          {/* Airdrop Status */}
          {airdropInfo && (
            <div className="card-cosmic p-4 max-w-md mx-auto lg:mx-0">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Airdrop Status</span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  airdropInfo.claimOpen 
                    ? "bg-success/20 text-success" 
                    : "bg-destructive/20 text-destructive"
                }`}>
                  {airdropInfo.claimOpen ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="text-sm text-muted-foreground">
                {totalClaimed} of {totalEligible} eligible wallets have claimed
              </div>
              <div className="w-full bg-muted rounded-full h-2 mt-2">
                <div 
                  className="h-2 bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-1000"
                  style={{ width: `${claimPercentage}%` }}
                />
              </div>
            </div>
          )}

          {/* Official Links */}
          <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
            <span className="text-sm text-muted-foreground">Official Links:</span>
            <a 
              href={`${etherscanBase}/token/${tokenAddress}`} 
              target="_blank"
              rel="noreferrer"
              className="text-sm text-primary hover:text-primary-glow transition-colors"
            >
              Explorer
            </a>
            <span className="text-muted-foreground">•</span>
            <a 
              href={`https://app.uniswap.org/swap?outputCurrency=${tokenAddress}&chain=${chainId === 11155111 ? 'sepolia' : 'ethereum'}`}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-secondary hover:text-secondary/80 transition-colors"
            >
              DEX
            </a>
            <span className="text-muted-foreground">•</span>
            <a 
              href="https://t.me/cosmiccoin" 
              target="_blank"
              rel="noreferrer"
              className="text-sm text-accent hover:text-accent/80 transition-colors"
            >
              Telegram
            </a>
          </div>
        </div>

        {/* Right Content - Hero Image */}
        <div className="relative animate-float">
          <div className="relative rounded-3xl overflow-hidden border border-primary/20 animate-pulse-glow">
            <img 
              src={heroImage} 
              alt="Cosmic Coin - Memecoin Adventure"
              className="w-full h-auto"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent" />
          </div>
          
          {/* Floating Elements */}
          <div className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-r from-primary to-primary-glow rounded-full flex items-center justify-center animate-bounce">
            <Rocket className="w-8 h-8 text-primary-foreground" />
          </div>
          
          <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-gradient-to-r from-secondary to-accent rounded-full flex items-center justify-center animate-pulse">
            <Gift className="w-6 h-6 text-secondary-foreground" />
          </div>
        </div>
      </div>
    </section>
  );
};