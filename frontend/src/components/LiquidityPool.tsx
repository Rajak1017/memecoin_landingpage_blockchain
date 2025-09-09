import { useEffect, useState } from "react";
import { useWallet } from "@/contexts/WalletContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Lock, Unlock, TrendingUp, BarChart3, Wallet, AlertCircle } from "lucide-react";
import { Api } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

export const LiquidityPool = () => {
  const { isConnected, address } = useWallet();
  const [cfg, setCfg] = useState<any>(null);
  const [tokenInfo, setTokenInfo] = useState<any>(null);
  const [poolInfo, setPoolInfo] = useState<any>(null);
  const [userPositions, setUserPositions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [liquidityAmount, setLiquidityAmount] = useState("");
  const [removeAmount, setRemoveAmount] = useState("");
  const [selectedFee, setSelectedFee] = useState(3000); // 0.3%

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [config, token, pool] = await Promise.all([
          Api.config(),
          Api.tokenInfo(),
          Api.liquidityPool(selectedFee)
        ]);
        setCfg(config);
        setTokenInfo(token);
        setPoolInfo(pool);
      } catch (error) {
        console.error("Failed to fetch liquidity data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedFee]);

  useEffect(() => {
    if (isConnected && address) {
      fetchUserPositions();
    }
  }, [isConnected, address]);

  const fetchUserPositions = async () => {
    try {
      const positions = await Api.liquidityPositions(address);
      setUserPositions(positions.positions || []);
    } catch (error) {
      console.error("Failed to fetch user positions:", error);
      // Mock data for demonstration
      setUserPositions([
        {
          id: "1",
          fee: 3000,
          liquidity: "1000000000000000000",
          token0: "COSMIC",
          token1: "WETH",
          feeGrowthInside0LastX128: "0",
          feeGrowthInside1LastX128: "0",
          tokensOwed0: "0",
          tokensOwed1: "0"
        }
      ]);
    }
  };

  const addLiquidity = async () => {
    if (!isConnected) {
      toast({ title: "Wallet Required", description: "Please connect your wallet first" });
      return;
    }
    
    if (!liquidityAmount || parseFloat(liquidityAmount) <= 0) {
      toast({ title: "Invalid Amount", description: "Please enter a valid liquidity amount" });
      return;
    }

    try {
      toast({ title: "Adding Liquidity", description: "This feature will be implemented with smart contract integration" });
      // TODO: Implement actual liquidity addition
    } catch (error) {
      toast({ title: "Error", description: "Failed to add liquidity" });
    }
  };

  const removeLiquidity = async () => {
    if (!isConnected) {
      toast({ title: "Wallet Required", description: "Please connect your wallet first" });
      return;
    }

    if (!removeAmount || parseFloat(removeAmount) <= 0) {
      toast({ title: "Invalid Amount", description: "Please enter a valid removal amount" });
      return;
    }

    try {
      toast({ title: "Removing Liquidity", description: "This feature will be implemented with smart contract integration" });
      // TODO: Implement actual liquidity removal
    } catch (error) {
      toast({ title: "Error", description: "Failed to remove liquidity" });
    }
  };

  const claimFees = async () => {
    if (!isConnected) {
      toast({ title: "Wallet Required", description: "Please connect your wallet first" });
      return;
    }

    try {
      toast({ title: "Claiming Fees", description: "This feature will be implemented with smart contract integration" });
      // TODO: Implement actual fee claiming
    } catch (error) {
      toast({ title: "Error", description: "Failed to claim fees" });
    }
  };

  const openUniswap = () => {
    if (cfg?.tokenAddress) {
      const uniswapUrl = `https://app.uniswap.org/#/add/${cfg.tokenAddress}/0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2/${selectedFee}`;
      window.open(uniswapUrl, '_blank');
    }
  };

  // Simple utility functions to replace ethers
  const formatUnits = (amount: string, decimals: number) => {
    try {
      const num = parseFloat(amount) / Math.pow(10, decimals);
      return num.toFixed(6);
    } catch {
      return "0";
    }
  };

  const parseUnits = (amount: string, decimals: number) => {
    try {
      return (parseFloat(amount) * Math.pow(10, decimals)).toString();
    } catch {
      return "0";
    }
  };

  if (loading) {
    return (
      <section id="liquidity" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="text-gradient-hero">Liquidity Pool</span>
            </h2>
            <p className="text-xl text-muted-foreground">Loading liquidity pool data...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="liquidity" className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="text-gradient-hero">Liquidity Pool</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Provide liquidity to earn trading fees and help maintain stable trading for COSMIC. 
            Choose your fee tier and start earning today!
          </p>
        </div>

        {/* Pool Overview */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="card-stats">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center">
                <BarChart3 className="w-5 h-5 mr-2" />
                Pool Fee
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gradient-accent">
                {(selectedFee / 10000).toFixed(2)}%
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Trading fee for this pool
              </p>
            </CardContent>
          </Card>

          <Card className="card-stats">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Total Liquidity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gradient-accent">
                {poolInfo ? formatUnits(poolInfo.liquidity, 18) : "0"}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Current pool liquidity
              </p>
            </CardContent>
          </Card>

          <Card className="card-stats">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center">
                <Wallet className="w-5 h-5 mr-2" />
                Your Positions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gradient-accent">
                {userPositions.length}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Active liquidity positions
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Liquidity Interface */}
        <Tabs defaultValue="add" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="add">Add Liquidity</TabsTrigger>
            <TabsTrigger value="remove">Remove Liquidity</TabsTrigger>
            <TabsTrigger value="positions">My Positions</TabsTrigger>
            <TabsTrigger value="trade">Trade</TabsTrigger>
          </TabsList>

          {/* Add Liquidity Tab */}
          <TabsContent value="add">
            <Card className="card-cosmic">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Lock className="w-5 h-5 mr-2" />
                  Add Liquidity
                </CardTitle>
                <CardDescription>
                  Provide liquidity to earn trading fees. You'll receive LP tokens representing your share.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!isConnected ? (
                  <div className="text-center py-8">
                    <Wallet className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Wallet Required</h3>
                    <p className="text-muted-foreground mb-4">
                      Connect your wallet to add liquidity to the pool
                    </p>
                    <Badge variant="secondary" className="text-lg px-4 py-2">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Connect Wallet First
                    </Badge>
                  </div>
                ) : (
                  <>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">COSMIC Amount</label>
                        <Input
                          type="number"
                          placeholder="0.0"
                          value={liquidityAmount}
                          onChange={(e) => setLiquidityAmount(e.target.value)}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">ETH Amount</label>
                        <Input
                          type="number"
                          placeholder="0.0"
                          value={liquidityAmount ? (parseFloat(liquidityAmount) * 0.0001).toFixed(6) : ""}
                          disabled
                          className="w-full bg-muted"
                        />
                      </div>
                    </div>
                    <Button 
                      onClick={addLiquidity}
                      className="w-full btn-hero"
                      disabled={!liquidityAmount || parseFloat(liquidityAmount) <= 0}
                    >
                      <Lock className="w-4 h-4 mr-2" />
                      Add Liquidity
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Remove Liquidity Tab */}
          <TabsContent value="remove">
            <Card className="card-cosmic">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Unlock className="w-5 h-5 mr-2" />
                  Remove Liquidity
                </CardTitle>
                <CardDescription>
                  Remove your liquidity and claim your tokens plus accumulated fees.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!isConnected ? (
                  <div className="text-center py-8">
                    <Wallet className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Wallet Required</h3>
                    <p className="text-muted-foreground mb-4">
                      Connect your wallet to remove liquidity from the pool
                    </p>
                    <Badge variant="secondary" className="text-lg px-4 py-2">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Connect Wallet First
                    </Badge>
                  </div>
                ) : (
                  <>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">LP Token Amount</label>
                        <Input
                          type="number"
                          placeholder="0.0"
                          value={removeAmount}
                          onChange={(e) => setRemoveAmount(e.target.value)}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">Estimated Return</label>
                        <Input
                          type="text"
                          placeholder="Calculating..."
                          disabled
                          className="w-full bg-muted"
                        />
                      </div>
                    </div>
                    <Button 
                      onClick={removeLiquidity}
                      className="w-full btn-secondary-hero"
                      disabled={!removeAmount || parseFloat(removeAmount) <= 0}
                    >
                      <Unlock className="w-4 h-4 mr-2" />
                      Remove Liquidity
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* My Positions Tab */}
          <TabsContent value="positions">
            <Card className="card-cosmic">
              <CardHeader>
                <CardTitle>My Liquidity Positions</CardTitle>
                <CardDescription>
                  View and manage your active liquidity positions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!isConnected ? (
                  <div className="text-center py-8">
                    <Wallet className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Wallet Required</h3>
                    <p className="text-muted-foreground mb-4">
                      Connect your wallet to view your liquidity positions
                    </p>
                    <Badge variant="secondary" className="text-lg px-4 py-2">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Connect Wallet First
                    </Badge>
                  </div>
                ) : userPositions.length === 0 ? (
                  <div className="text-center py-8">
                    <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No Positions Found</h3>
                    <p className="text-muted-foreground mb-4">
                      You don't have any active liquidity positions yet
                    </p>
                    <Button onClick={() => {
                      const addTab = document.querySelector('[data-value="add"]') as HTMLElement;
                      if (addTab) addTab.click();
                    }}>
                      Add Your First Position
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userPositions.map((position, index) => (
                      <div key={index} className="border border-border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold">Position #{position.id}</h4>
                            <p className="text-sm text-muted-foreground">
                              {position.token0}/{position.token1} - {(position.fee / 10000).toFixed(2)}%
                            </p>
                          </div>
                          <Badge variant="outline">Active</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Liquidity:</span>
                            <div className="font-medium">{formatUnits(position.liquidity, 18)}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Fees Earned:</span>
                            <div className="font-medium">
                              {formatUnits(position.tokensOwed0, 18)} COSMIC
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Button size="sm" variant="outline" onClick={claimFees}>
                            Claim Fees
                          </Button>
                          <Button size="sm" variant="outline">
                            View on Uniswap
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Trade Tab */}
          <TabsContent value="trade">
            <Card className="card-cosmic">
              <CardHeader>
                <CardTitle>Trade COSMIC</CardTitle>
                <CardDescription>
                  Swap tokens directly on Uniswap V3
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center py-8">
                  <ExternalLink className="w-16 h-16 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Trade on Uniswap</h3>
                  <p className="text-muted-foreground mb-4">
                    Get the best prices and lowest fees by trading directly on Uniswap V3
                  </p>
                  <Button onClick={openUniswap} className="btn-hero">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open Uniswap
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Fee Tier Selection */}
        <div className="mt-8">
          <Card className="card-cosmic">
            <CardHeader>
              <CardTitle>Select Fee Tier</CardTitle>
              <CardDescription>
                Choose the fee tier that best suits your trading strategy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { fee: 500, label: "0.05%", description: "Best for stable pairs" },
                  { fee: 3000, label: "0.3%", description: "Most common pairs" },
                  { fee: 10000, label: "1%", description: "Exotic pairs" }
                ].map((tier) => (
                  <button
                    key={tier.fee}
                    onClick={() => setSelectedFee(tier.fee)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedFee === tier.fee
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="text-lg font-bold">{tier.label}</div>
                    <div className="text-sm text-muted-foreground">{tier.description}</div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};
