import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { MessageCircle, Twitter, Users2, Shield, TrendingUp, Gift, Users, Target } from "lucide-react";
import { Api } from "@/lib/api";

interface CommunityStats {
  totalClaimed: number;
  totalEligible: number;
  claimPercentage: number;
  averageClaimAmount: string;
}

export const Community = () => {
  const [stats, setStats] = useState<CommunityStats | null>(null);
  const [airdropInfo, setAirdropInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCommunityData = async () => {
      try {
        setLoading(true);
        const info = await Api.airdropInfo();
        setAirdropInfo(info);
        
        // Calculate community statistics
        const totalEligible = info.firstCap || 200;
        const totalClaimed = info.firstCount || 0;
        const claimPercentage = totalEligible > 0 ? Math.round((totalClaimed / totalEligible) * 100) : 0;
        const averageClaimAmount = info.firstAmount ? `${Number(BigInt(info.firstAmount) / BigInt(10 ** 18))} COSMIC` : "0 COSMIC";
        
        setStats({
          totalClaimed,
          totalEligible,
          claimPercentage,
          averageClaimAmount
        });
      } catch (error) {
        console.error("Failed to fetch community data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunityData();
  }, []);

  const communityLinks = [
    {
      name: "Telegram",
      description: "Join our main community chat",
      members: stats ? `${stats.totalClaimed}+` : "Loading...",
      icon: MessageCircle,
      url: "https://t.me/cosmiccoin",
      color: "from-secondary to-accent",
      status: "Active"
    },
    {
      name: "Twitter",
      description: "Follow for latest updates",
      members: stats ? `${stats.totalClaimed}+` : "Loading...",
      icon: Twitter,
      url: "https://twitter.com/cosmiccoin",
      color: "from-primary to-secondary",
      status: "Active"
    },
    {
      name: "Discord",
      description: "Connect with fellow cosmonauts",
      members: stats ? `${stats.totalClaimed}+` : "Loading...",
      icon: Users2,
      url: "https://discord.gg/cosmiccoin",
      color: "from-accent to-primary",
      status: "Coming Soon"
    }
  ];

  if (loading) {
    return (
      <section id="community" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="text-gradient-hero">Community</span>
            </h2>
            <p className="text-xl text-muted-foreground">Loading community data...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="community" className="py-20 px-4">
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
            <span className="text-gradient-hero">Community</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Join {stats?.totalClaimed || 0} cosmic travelers who have already claimed their airdrop! 
            Be part of our growing community on the journey to the moon.
          </p>
        </div>

        {/* Real Community Statistics */}
        <div className="grid md:grid-cols-4 gap-6 mb-16">
          <div className="card-stats text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <div className="text-3xl font-bold text-gradient-accent mb-2">{stats?.totalClaimed || 0}</div>
            <div className="text-muted-foreground">Total Claims</div>
          </div>
          
          <div className="card-stats text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-secondary to-accent rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-white" />
            </div>
            <div className="text-3xl font-bold text-gradient-accent mb-2">{stats?.totalEligible || 200}</div>
            <div className="text-muted-foreground">Total Eligible</div>
          </div>
          
          <div className="card-stats text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-accent to-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Gift className="w-8 h-8 text-white" />
            </div>
            <div className="text-3xl font-bold text-gradient-accent mb-2">{stats?.claimPercentage || 0}%</div>
            <div className="text-muted-foreground">Claim Rate</div>
          </div>
          
          <div className="card-stats text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div className="text-3xl font-bold text-gradient-accent mb-2">{stats?.averageClaimAmount || "0 COSMIC"}</div>
            <div className="text-muted-foreground">Per Claim</div>
          </div>
        </div>

        {/* Community Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {communityLinks.map((community, index) => {
            const IconComponent = community.icon;
            return (
              <div
                key={index}
                className="card-cosmic group hover:scale-105 transition-all duration-300"
              >
                <div className={`w-16 h-16 bg-gradient-to-r ${community.color} rounded-2xl flex items-center justify-center mb-6 group-hover:animate-pulse`}>
                  <IconComponent className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-2xl font-bold mb-3">{community.name}</h3>
                <p className="text-muted-foreground mb-4">{community.description}</p>
                
                <div className="flex items-center justify-between mb-6">
                  <span className="text-sm text-muted-foreground">Members</span>
                  <span className="text-lg font-bold text-gradient-accent">
                    {community.members}
                  </span>
                </div>

                <div className="mb-4">
                  <span className={`
                    inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
                    ${community.status === "Active" ? "bg-success/20 text-success" : "bg-warning/20 text-warning"}
                  `}>
                    {community.status}
                  </span>
                </div>

                <Button 
                  className="w-full btn-outline-hero"
                  onClick={() => window.open(community.url, '_blank')}
                  disabled={community.status === "Coming Soon"}
                >
                  {community.status === "Coming Soon" ? "Coming Soon" : `Join ${community.name}`}
                </Button>
              </div>
            );
          })}
        </div>

        {/* Community Rules & Safety */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Community Rules */}
          <div className="card-cosmic">
            <div className="flex items-center mb-6">
              <Shield className="w-6 h-6 text-success mr-3" />
              <h3 className="text-2xl font-bold">Community Guidelines</h3>
            </div>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-start">
                <span className="text-success mr-2">•</span>
                Be respectful and kind to all community members
              </li>
              <li className="flex items-start">
                <span className="text-success mr-2">•</span>
                No spam, scams, or inappropriate content
              </li>
              <li className="flex items-start">
                <span className="text-success mr-2">•</span>
                Keep discussions related to COSMIC and crypto
              </li>
              <li className="flex items-start">
                <span className="text-success mr-2">•</span>
                Help newcomers and share knowledge
              </li>
              <li className="flex items-start">
                <span className="text-success mr-2">•</span>
                Report suspicious activity to moderators
              </li>
              <li className="flex items-start">
                <span className="text-success mr-2">•</span>
                Have fun and enjoy the cosmic journey! 🚀
              </li>
            </ul>
          </div>

          {/* Safety Tips */}
          <div className="card-cosmic">
            <div className="flex items-center mb-6">
              <TrendingUp className="w-6 h-6 text-warning mr-3" />
              <h3 className="text-2xl font-bold">Stay Safe</h3>
            </div>
            <div className="space-y-4">
              <div className="bg-warning/10 border border-warning/30 rounded-lg p-4">
                <h4 className="font-semibold text-warning mb-2">Official Channels Only</h4>
                <p className="text-sm text-muted-foreground">
                  Only trust information from our verified official channels. 
                  Beware of impersonators and fake groups.
                </p>
              </div>
              
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4">
                <h4 className="font-semibold text-destructive mb-2">Never Share Private Keys</h4>
                <p className="text-sm text-muted-foreground">
                  Our team will NEVER ask for your seed phrase, private keys, or passwords. 
                  Keep them secure and private.
                </p>
              </div>

              <div className="bg-primary/10 border border-primary/30 rounded-lg p-4">
                <h4 className="font-semibold text-primary mb-2">Verify Contracts</h4>
                <p className="text-sm text-muted-foreground">
                  Always verify contract addresses on official sources before any transactions.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-16 text-center">
          <div className="card-cosmic max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold mb-4">Ready to Join?</h3>
            <p className="text-muted-foreground mb-6">
              Start your cosmic journey today and be part of our growing community of {stats?.totalClaimed || 0} members!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button className="btn-hero" onClick={() => window.open("https://t.me/cosmiccoin", "_blank")}>
                <MessageCircle className="w-4 h-4 mr-2" />
                Join Telegram
              </Button>
              <Button className="btn-secondary-hero" onClick={() => window.open("https://twitter.com/cosmiccoin", "_blank")}>
                <Twitter className="w-4 h-4 mr-2" />
                Follow Twitter
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};