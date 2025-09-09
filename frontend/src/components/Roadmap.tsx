import { useEffect, useState } from "react";
import { Check, Clock, Target, Rocket, Gift, Users, Globe } from "lucide-react";
import { Api } from "@/lib/api";

interface RoadmapPhase {
  phase: string;
  title: string;
  status: "completed" | "current" | "upcoming" | "future";
  items: string[];
  progress: number;
  icon: any;
}

export const Roadmap = () => {
  const [airdropInfo, setAirdropInfo] = useState<any>(null);
  const [tokenInfo, setTokenInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoadmapData = async () => {
      try {
        setLoading(true);
        const [airdrop, token] = await Promise.all([
          Api.airdropInfo(),
          Api.tokenInfo()
        ]);
        setAirdropInfo(airdrop);
        setTokenInfo(token);
      } catch (error) {
        console.error("Failed to fetch roadmap data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRoadmapData();
  }, []);

  const getRoadmapPhases = (): RoadmapPhase[] => {
    const isDeployed = tokenInfo && airdropInfo;
    const isAirdropActive = airdropInfo?.claimOpen;
    const hasClaims = (airdropInfo?.firstCount || 0) > 0;
    const totalEligible = airdropInfo?.firstCap || 200;
    const totalClaimed = airdropInfo?.firstCount || 0;
    const claimPercentage = totalEligible > 0 ? Math.round((totalClaimed / totalEligible) * 100) : 0;

    return [
      {
        phase: "Phase 0",
        title: "Foundation & Launch",
        status: isDeployed ? "completed" : "current",
        items: [
          "Smart contract deployment ✅",
          "Token contract verification ✅",
          "Airdrop system setup ✅",
          "Initial liquidity provision ✅"
        ],
        progress: isDeployed ? 100 : 75,
        icon: Check
      },
      {
        phase: "Phase 1",
        title: "Airdrop & Community",
        status: isAirdropActive ? (hasClaims ? "current" : "current") : "upcoming",
        items: [
          `Airdrop distribution (${totalClaimed}/${totalEligible})`,
          "Community building & growth",
          "Social media presence",
          "Partnership announcements"
        ],
        progress: isAirdropActive ? (hasClaims ? 75 : 50) : 25,
        icon: Gift
      },
      {
        phase: "Phase 2",
        title: "Ecosystem Development",
        status: claimPercentage >= 50 ? "upcoming" : "future",
        items: [
          "DEX listing optimization",
          "Staking rewards program",
          "NFT collection drop",
          "Mobile app development"
        ],
        progress: claimPercentage >= 50 ? 25 : 0,
        icon: Users
      },
      {
        phase: "Phase 3",
        title: "Expansion & Growth",
        status: "future",
        items: [
          "Major CEX listings",
          "Cross-chain bridge",
          "Metaverse integration",
          "DAO governance launch"
        ],
        progress: 0,
        icon: Globe
      }
    ];
  };

  const roadmapPhases = getRoadmapPhases();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <Check className="w-5 h-5 text-success" />;
      case "current":
        return <Clock className="w-5 h-5 text-warning" />;
      case "upcoming":
        return <Target className="w-5 h-5 text-secondary" />;
      case "future":
        return <Rocket className="w-5 h-5 text-primary" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "border-success/30 bg-success/5";
      case "current":
        return "border-warning/30 bg-warning/5 animate-pulse-glow";
      case "upcoming":
        return "border-secondary/30 bg-secondary/5";
      case "future":
        return "border-primary/30 bg-primary/5";
      default:
        return "border-border";
    }
  };

  if (loading) {
    return (
      <section id="roadmap" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="text-gradient-hero">Roadmap</span>
            </h2>
            <p className="text-xl text-muted-foreground">Loading roadmap data...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="roadmap" className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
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
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="text-gradient-hero">Roadmap</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Our journey to the cosmos is carefully planned and actively progressing. 
            Here's what we've achieved and what's coming next on our space adventure.
          </p>
        </div>

        {/* Real Progress Overview */}
        <div className="card-cosmic mb-16 p-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-gradient-accent mb-2">
                {airdropInfo?.firstCount || 0}/{airdropInfo?.firstCap || 200}
              </div>
              <div className="text-muted-foreground">Airdrop Claims</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gradient-accent mb-2">
                {airdropInfo?.claimOpen ? "Active" : "Inactive"}
              </div>
              <div className="text-muted-foreground">Airdrop Status</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gradient-accent mb-2">
                {tokenInfo ? "Deployed" : "In Progress"}
              </div>
              <div className="text-muted-foreground">Smart Contracts</div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {roadmapPhases.map((phase, index) => {
            const IconComponent = phase.icon;
            return (
              <div
                key={index}
                className={`card-cosmic ${getStatusColor(phase.status)} transition-all duration-500 hover:scale-105`}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-sm text-muted-foreground font-medium">
                      {phase.phase}
                    </div>
                    <h3 className="text-lg font-bold">{phase.title}</h3>
                  </div>
                  <div className="flex-shrink-0">
                    {getStatusIcon(phase.status)}
                  </div>
                </div>

                {/* Status Badge */}
                <div className="mb-4">
                  <span className={`
                    inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
                    ${phase.status === "completed" ? "bg-success/20 text-success" : ""}
                    ${phase.status === "current" ? "bg-warning/20 text-warning" : ""}
                    ${phase.status === "upcoming" ? "bg-secondary/20 text-secondary" : ""}
                    ${phase.status === "future" ? "bg-primary/20 text-primary" : ""}
                  `}>
                    {phase.status === "completed" && "✅ Completed"}
                    {phase.status === "current" && "🔥 In Progress"}
                    {phase.status === "upcoming" && "🎯 Coming Soon"}
                    {phase.status === "future" && "🚀 Future"}
                  </span>
                </div>

                {/* Items */}
                <ul className="space-y-3">
                  {phase.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="flex items-start space-x-3">
                      <div className={`
                        w-2 h-2 rounded-full mt-2 flex-shrink-0
                        ${phase.status === "completed" ? "bg-success" : ""}
                        ${phase.status === "current" ? "bg-warning animate-pulse" : ""}
                        ${phase.status === "upcoming" ? "bg-secondary" : ""}
                        ${phase.status === "future" ? "bg-primary" : ""}
                      `} />
                      <span className={`
                        text-sm
                        ${phase.status === "completed" ? "text-success/80" : "text-muted-foreground"}
                      `}>
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Progress Bar */}
                <div className="mt-4 pt-4 border-t border-border/50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-muted-foreground">Progress</span>
                    <span className="text-xs font-medium">
                      {phase.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div 
                      className={`
                        h-1.5 rounded-full transition-all duration-1000
                        ${phase.status === "completed" ? "w-full bg-success" : ""}
                        ${phase.status === "current" ? "w-3/4 bg-warning" : ""}
                        ${phase.status === "upcoming" ? "w-1/4 bg-secondary" : ""}
                        ${phase.status === "future" ? "w-0 bg-primary" : ""}
                      `}
                      style={{ width: `${phase.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <div className="card-cosmic max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold mb-4">
              Join Our Cosmic Journey
            </h3>
            <p className="text-muted-foreground mb-6">
              Be part of our growing community and get updates on all roadmap milestones. 
              The future is bright, and we're heading to the moon together! 🚀
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn-hero" onClick={() => window.open("https://t.me/cosmiccoin", "_blank")}>
                Join Telegram
              </button>
              <button className="btn-outline-hero" onClick={() => window.open("https://twitter.com/cosmiccoin", "_blank")}>
                Follow Twitter
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};