import { useEffect, useMemo, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Api } from "@/lib/api";

type Slice = { name: string; value: number; color: string; amountDisplay?: string };

const plannedSlices: Slice[] = [
  { name: "Airdrop", value: 40, color: "hsl(280, 100%, 65%)" },
  { name: "Liquidity Pool", value: 30, color: "hsl(180, 100%, 60%)" },
  { name: "Team", value: 15, color: "hsl(120, 100%, 60%)" },
  { name: "Marketing", value: 10, color: "hsl(45, 100%, 60%)" },
  { name: "Treasury", value: 5, color: "hsl(340, 100%, 65%)" },
];

function formatAmount(amountWei: string, decimals: number): string {
  try {
    const d = BigInt(10) ** BigInt(decimals);
    const n = BigInt(amountWei);
    const whole = n / d;
    // Display with commas and no decimals for brevity
    return Number(whole).toLocaleString();
  } catch {
    return amountWei;
  }
}

export const Tokenomics = () => {
  const [totalSupply, setTotalSupply] = useState<string>("100000000");
  const [decimals, setDecimals] = useState<number>(18);
  const [tokenAddress, setTokenAddress] = useState<string>("");
  const [airdropAddress, setAirdropAddress] = useState<string>("");
  const [airdropBalance, setAirdropBalance] = useState<string>("0");
  const [chainId, setChainId] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const cfg = await Api.config();
        setTokenAddress(cfg.tokenAddress);
        setAirdropAddress(cfg.airdropAddress);
        setChainId(cfg.chainId ?? null);
      } catch {}
      try {
        const info = await Api.tokenInfo();
        setTotalSupply(info.totalSupply);
        setDecimals(info.decimals);
      } catch {}
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        if (!airdropAddress) return;
        const bal = await Api.tokenBalance(airdropAddress);
        setAirdropBalance(bal.balance);
      } catch {}
    })();
  }, [airdropAddress]);

  const computedSlices: Slice[] = useMemo(() => {
    // Prepare dynamic amounts for display under each slice
    const totalDisplay = formatAmount(totalSupply, decimals);
    const dynamic = plannedSlices.map((s) => ({ ...s }));

    // Compute nominal amounts from planned percentages
    const totalBN = BigInt(totalSupply || "0");
    for (const s of dynamic) {
      const part = (totalBN * BigInt(s.value)) / BigInt(100);
      s.amountDisplay = `${formatAmount(part.toString(), decimals)} COSMIC`;
    }

    // Override airdrop amount with actual airdrop balance if available
    if (airdropBalance && airdropBalance !== "0") {
      const idx = dynamic.findIndex((s) => s.name === "Airdrop");
      if (idx >= 0) {
        dynamic[idx].amountDisplay = `${formatAmount(airdropBalance, decimals)} COSMIC`;
      }
    }

    return dynamic;
  }, [totalSupply, decimals, airdropBalance]);

  const etherscanBase = chainId === 11155111 ? "https://sepolia.etherscan.io" : "https://etherscan.io";

  return (
    <section id="tokenomics" className="py-20 px-4">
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
            <span className="text-gradient-hero">Tokenomics</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Fair distribution designed for community growth and long-term sustainability. 
            No hidden allocations, full transparency.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Chart */}
          <div className="card-cosmic">
            <h3 className="text-2xl font-bold mb-6 text-center">Token Distribution</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={computedSlices}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {computedSlices.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(231, 15%, 12%)",
                      border: "1px solid hsl(231, 15%, 20%)",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                    itemStyle={{ color: "#fff" }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Breakdown */}
          <div className="space-y-6">
            {computedSlices.map((item, index) => {
              const isExternal = item.name === "Treasury" && tokenAddress;
              const href =
                item.name === "Liquidity Pool" ? "#liquidity" :
                item.name === "Airdrop" ? "#claim" :
                item.name === "Marketing" ? "#community" :
                item.name === "Team" ? "#roadmap" :
                (item.name === "Treasury" && tokenAddress ? `${etherscanBase}/token/${tokenAddress}` : "#");

              const description =
                item.name === "Airdrop" ? "40% distributed to early supporters and community members" :
                item.name === "Liquidity Pool" ? "30% locked in DEX liquidity pools for trading" :
                item.name === "Team" ? "15% vested over 24 months for development" :
                item.name === "Marketing" ? "10% for partnerships and growth initiatives" :
                item.name === "Treasury" ? "5% reserved for future development and governance" : "";

              return (
                <a
                  key={index}
                  href={href}
                  {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="card-stats card-link cursor-pointer hover:ring-2 hover:ring-primary/40 transition"
                  aria-label={`${item.name} - ${description}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <h4 className="text-lg font-semibold">{item.name}</h4>
                    </div>
                    <span className="text-2xl font-bold text-gradient-accent">
                      {item.value}%
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {description}
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    {item.amountDisplay}
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {/* Key Stats */}
        <div className="mt-16 grid md:grid-cols-4 gap-6">
          <div className="card-stats text-center">
            <div className="text-3xl font-bold text-gradient-accent mb-2">{formatAmount(totalSupply, decimals)}</div>
            <div className="text-muted-foreground">Total Supply</div>
          </div>
          <div className="card-stats text-center">
            <div className="text-3xl font-bold text-gradient-accent mb-2">{decimals}</div>
            <div className="text-muted-foreground">Decimals</div>
          </div>
          <div className="card-stats text-center">
            <div className="text-3xl font-bold text-gradient-accent mb-2">No</div>
            <div className="text-muted-foreground">Mint Function</div>
          </div>
          <div className="card-stats text-center">
            <div className="text-3xl font-bold text-gradient-accent mb-2">Verified</div>
            <a
              href={tokenAddress ? `${etherscanBase}/address/${tokenAddress}` : "#"}
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:text-foreground"
            >
              Smart Contract
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};