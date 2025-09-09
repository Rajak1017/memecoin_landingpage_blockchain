import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/contexts/WalletContext";
import { Check, Clock, AlertTriangle, ExternalLink, Gift, Zap } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";

type ClaimStatus = "not-checked" | "checking" | "eligible" | "not-eligible" | "already-claimed" | "claiming" | "claimed";

export const ClaimSection = () => {
  const { isConnected, address } = useWallet();
  const [claimStatus, setClaimStatus] = useState<ClaimStatus>("not-checked");
  const [claimAmount, setClaimAmount] = useState("");
  const [txHash, setTxHash] = useState("");
  const [backendOk, setBackendOk] = useState<boolean>(true);

  // Format wei amount to readable COSMIC tokens
  const formatAmount = (amount: string) => {
    if (!amount) return "0 COSMIC";
    const wei = BigInt(amount);
    const cosmic = Number(wei) / Math.pow(10, 18);
    return `${cosmic} COSMIC`;
  };

  useEffect(() => {
    Api.health().then(() => setBackendOk(true)).catch(() => setBackendOk(false));
  }, []);

  const checkEligibility = async () => {
    if (!isConnected || !address) {
      toast({ title: "Wallet Required", description: "Please connect your wallet first" });
      return;
    }

    setClaimStatus("checking");
    try {
      // Try first-come-first-serve info to show 20 tokens if available
      const info = await Api.airdropInfo();
      const claimedRes = await Api.airdropClaimed(address);
      if (claimedRes.claimed) {
        setClaimStatus("already-claimed");
        return;
      }
      if (info.firstAmount && info.firstCap && info.firstCount !== undefined && info.firstCount < info.firstCap) {
        setClaimAmount(info.firstAmount);
        setClaimStatus("eligible");
        return;
      }
      const { proof, amount } = await Api.airdropProof(address);
      if (!proof?.length) {
        setClaimStatus("not-eligible");
        return;
      }
      setClaimAmount(amount);
      setClaimStatus("eligible");
    } catch (e) {
      setClaimStatus("not-checked");
      toast({ title: "Error", description: (e as Error).message });
    }
  };

  const claimAirdrop = async () => {
    if (!isConnected || !address) {
      toast({ title: "Wallet Required", description: "Please connect your wallet first" });
      return;
    }

    setClaimStatus("claiming");
    try {
      // Attempt first-come-first-serve claim first
      try {
        const { txHash } = await Api.airdropClaimFirst(address);
        setTxHash(txHash);
        const info = await Api.airdropInfo();
        setClaimAmount(info.firstAmount || claimAmount);
        setClaimStatus("claimed");
        toast({ title: "🎉 Airdrop Claimed!", description: `Successfully claimed ${info.firstAmount || claimAmount} tokens` });
        return;
      } catch {
        // Fallback to Merkle claim
      }
      const { proof, amount } = await Api.airdropProof(address);
      const { txHash } = await Api.airdropClaimRelay(address, amount, proof);
      setTxHash(txHash);
      setClaimAmount(amount);
      setClaimStatus("claimed");
      toast({ title: "🎉 Airdrop Claimed!", description: `Successfully claimed ${amount} tokens` });
    } catch (e) {
      setClaimStatus("eligible");
      toast({ title: "Claim failed", description: (e as Error).message });
    }
  };

  const renderClaimContent = () => {
    switch (claimStatus) {
      case "not-checked":
        return (
          <div className="text-center space-y-6">
            {/* COSMIC Logo */}
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center overflow-hidden shadow-lg">
                <img 
                  src="/coin_logo.png" 
                  alt="COSMIC Logo" 
                  className="w-16 h-16 object-cover"
                />
              </div>
            </div>
            <div className="w-20 h-20 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center mx-auto animate-pulse-glow">
              <Gift className="w-10 h-10 text-primary-foreground" />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-3">Check Your Eligibility</h3>
              <p className="text-muted-foreground">
                Connect your wallet to check if you're eligible for the COSMIC airdrop.
                Distribution is based on early community participation and engagement.
              </p>
            </div>
            {!isConnected ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-4">Please connect your wallet first</p>
                <Badge variant="secondary" className="text-lg px-4 py-2">
                  Connect Wallet Required
                </Badge>
              </div>
            ) : (
              <Button 
                onClick={checkEligibility}
                className="btn-hero text-lg px-8 py-6"
              >
                <Zap className="w-5 h-5 mr-2" />
                Check Eligibility
              </Button>
            )}
          </div>
        );

      case "checking":
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center mx-auto">
              <div className="w-8 h-8 border-4 border-primary-foreground border-t-transparent rounded-full animate-spin" />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-3">Checking Eligibility...</h3>
              <p className="text-muted-foreground">
                Please wait while we verify your wallet against our airdrop list.
              </p>
            </div>
          </div>
        );

      case "eligible":
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-r from-success to-accent rounded-full flex items-center justify-center mx-auto animate-bounce">
              <Check className="w-10 h-10 text-success-foreground" />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-3 text-gradient-accent">
                🎉 Congratulations!
              </h3>
              <p className="text-muted-foreground mb-4">
                You're eligible to claim your COSMIC airdrop!
              </p>
              <div className="bg-success/10 border border-success/30 rounded-lg p-4">
                <div className="text-3xl font-bold text-gradient-accent mb-2">
                  {formatAmount(claimAmount)}
                </div>
                <div className="text-sm text-muted-foreground">
                  Estimated gas: ~0.003 ETH
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <Button 
                onClick={claimAirdrop}
                className="btn-hero text-lg px-8 py-6 w-full"
              >
                <Gift className="w-5 h-5 mr-2" />
                Claim Airdrop
              </Button>
              <div className="text-xs text-muted-foreground">
                 ⚠️ Make sure you're on the correct network and have enough ETH for gas
              </div>
            </div>
          </div>
        );

      case "claiming":
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-r from-warning to-primary rounded-full flex items-center justify-center mx-auto animate-pulse">
              <Clock className="w-10 h-10 text-warning-foreground" />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-3">Claiming in Progress...</h3>
              <p className="text-muted-foreground">
                Your transaction is being processed. Please don't close this page.
              </p>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center justify-center gap-2 text-success">
                  <Check className="w-4 h-4" />
                  Transaction signed
                </div>
                <div className="flex items-center justify-center gap-2 text-warning">
                  <div className="w-4 h-4 border-2 border-warning border-t-transparent rounded-full animate-spin" />
                  Broadcasting to network...
                </div>
              </div>
            </div>
          </div>
        );

      case "claimed":
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-r from-success to-accent rounded-full flex items-center justify-center mx-auto animate-bounce">
              <Check className="w-10 h-10 text-success-foreground" />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-3 text-gradient-accent">
                🚀 Successfully Claimed!
              </h3>
              <p className="text-muted-foreground mb-4">
                Your COSMIC tokens have been sent to your wallet.
              </p>
              <div className="bg-success/10 border border-success/30 rounded-lg p-4">
                <div className="text-2xl font-bold text-gradient-accent mb-2">
                  {formatAmount(claimAmount)}
                </div>
                <div className="text-sm text-muted-foreground">
                  Claimed successfully!
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <Button 
                onClick={() => window.open(`https://etherscan.io/tx/${txHash}`, '_blank')}
                className="btn-secondary-hero text-lg px-8 py-6 w-full"
              >
                <ExternalLink className="w-5 h-5 mr-2" />
                View on Explorer
              </Button>
              <div className="flex gap-2">
                <Button className="btn-outline-hero flex-1">
                  Share Success
                </Button>
                <Button className="btn-outline-hero flex-1">
                  Invite Friends
                </Button>
              </div>
            </div>
          </div>
        );

      case "not-eligible":
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-r from-muted to-destructive/50 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-10 h-10 text-destructive" />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-3">Not Eligible</h3>
              <p className="text-muted-foreground">
                Unfortunately, your wallet is not eligible for the current airdrop.
                Don't worry - join our community for future opportunities!
              </p>
            </div>
            <div className="space-y-3">
              <Button className="btn-secondary-hero text-lg px-8 py-6 w-full">
                Join Community
              </Button>
              <Button 
                onClick={() => setClaimStatus("not-checked")}
                className="btn-outline-hero w-full"
              >
                Check Different Wallet
              </Button>
            </div>
          </div>
        );

      case "already-claimed":
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-r from-success to-accent rounded-full flex items-center justify-center mx-auto">
              <Check className="w-10 h-10 text-success-foreground" />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-3">Already Claimed</h3>
              <p className="text-muted-foreground">
                You have already claimed your COSMIC airdrop.
              </p>
              {txHash && (
                <Button 
                  onClick={() => window.open(`https://etherscan.io/tx/${txHash}`, '_blank')}
                  className="btn-outline-hero"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Transaction
                </Button>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <section id="claim" className="py-20 px-4 cosmic-bg">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="text-gradient-hero">Claim Airdrop</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Join the cosmic community and claim your free COSMIC tokens. 
            Limited time offer for early supporters! 🎁
          </p>
          <div className="flex justify-center mt-6">
            <div className="text-center">
              {isConnected ? (
                <div className="bg-success/20 text-success border border-success/30 rounded-full px-4 py-2">
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse inline-block mr-2" />
                  Wallet Connected: {address?.slice(0, 6)}...{address?.slice(-4)}
                </div>
              ) : (
                <div className="bg-muted/20 text-muted-foreground border border-muted/30 rounded-full px-4 py-2">
                  <AlertTriangle className="w-4 h-4 inline-block mr-2" />
                  Please connect wallet in the navigation bar
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="card-cosmic max-w-2xl mx-auto">
          {renderClaimContent()}
        </div>

        {/* Safety Tips */}
        <div className="mt-12 card-cosmic max-w-2xl mx-auto">
          <h4 className="text-lg font-bold mb-4 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-warning" />
            Safety Tips
          </h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Only use this official website for claiming</li>
            <li>• Never share your seed phrase or private keys</li>
            <li>• Verify the contract address before any transaction</li>
            <li>• Be aware of gas fees before claiming</li>
            <li>• Report any suspicious activity to our team</li>
          </ul>
        </div>
      </div>
    </section>
  );
};