import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/Hero";
import { Tokenomics } from "@/components/Tokenomics";
import { Roadmap } from "@/components/Roadmap";
import { ClaimSection } from "@/components/ClaimSection";
import { Community } from "@/components/Community";
import { Buy } from "@/components/Buy";
import { LiquidityPool } from "@/components/LiquidityPool";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        <Hero />
        <Tokenomics />
        <Roadmap />
        <Buy />
        <LiquidityPool />
        <ClaimSection />
        <Community />
      </main>
      
      {/* Footer */}
      <footer className="border-t border-border py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            {/* COSMIC Logo in Footer */}
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-r from-primary to-secondary rounded-2xl flex items-center justify-center overflow-hidden shadow-lg">
                <img 
                  src="/coin_logo.png" 
                  alt="COSMIC Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gradient-hero mb-4">COSMIC COIN</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Join us on our cosmic journey to the moon and beyond. 
              Together, we're building the future of meme coins! 🚀
            </p>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex flex-wrap gap-6 justify-center md:justify-start">
              <a href="#home" className="text-muted-foreground hover:text-foreground transition-colors">Home</a>
              <a href="#tokenomics" className="text-muted-foreground hover:text-foreground transition-colors">Tokenomics</a>
              <a href="#roadmap" className="text-muted-foreground hover:text-foreground transition-colors">Roadmap</a>
              <a href="#liquidity" className="text-muted-foreground hover:text-foreground transition-colors">Liquidity</a>
              <a href="#claim" className="text-muted-foreground hover:text-foreground transition-colors">Claim</a>
              <a href="#community" className="text-muted-foreground hover:text-foreground transition-colors">Community</a>
            </div>
            
            <div className="text-sm text-muted-foreground">
              © 2024 Cosmic Coin. Not financial advice. DYOR.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
