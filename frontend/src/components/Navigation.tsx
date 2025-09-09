import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/contexts/WalletContext";
import { Menu, X, Copy, Wallet } from "lucide-react";
import { CosmicLogo } from "@/components/ui/cosmic-logo";
import { toast } from "@/hooks/use-toast";

export const Navigation = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isConnected, address, connectWallet, disconnectWallet, isConnecting } = useWallet();

  const navItems = [
    { name: "Home", href: "#hero" },
    { name: "Tokenomics", href: "#tokenomics" },
    { name: "Roadmap", href: "#roadmap" },
    { name: "Claim", href: "#claim" },
    { name: "Buy", href: "#buy" },
    { name: "Liquidity", href: "#liquidity" },
    { name: "Community", href: "#community" },
  ];

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    toast({
      title: "Address Copied",
      description: "Wallet address copied to clipboard",
    });
  };

  const renderWalletButton = () => {
    if (isConnected) {
      return (
        <div className="flex items-center gap-2">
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
        className="btn-hero"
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

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <CosmicLogo size="sm" />
            <span className="text-xl font-bold text-gradient-hero">
              COSMIC COIN
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-muted-foreground hover:text-foreground transition-colors font-medium"
              >
                {item.name}
              </a>
            ))}
          </div>

          {/* Wallet Connect */}
          <div className="hidden md:block">
            {renderWalletButton()}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col space-y-4">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="text-muted-foreground hover:text-foreground transition-colors font-medium px-2 py-1"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.name}
                </a>
              ))}
              <div className="pt-4">
                {renderWalletButton()}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};