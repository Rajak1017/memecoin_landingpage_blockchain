export type BackendConfig = { tokenAddress: string; airdropAddress: string; chainId: number };

const BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

async function get<T>(path: string): Promise<T> {
	const r = await fetch(`${BASE_URL}${path}`);
	if (!r.ok) throw new Error(`GET ${path} failed`);
	return r.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
	const r = await fetch(`${BASE_URL}${path}`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	});
	if (!r.ok) throw new Error(`POST ${path} failed`);
	return r.json();
}

export const Api = {
	config: () => get<BackendConfig>('/config'),
	health: () => get<{ ok: boolean }>('/health'),
	tokenInfo: () => get<{ address: string; name: string; symbol: string; decimals: number; totalSupply: string; logo: string }>(
		'/token/info'
	),
	tokenBalance: (address: string) => get<{ address: string; balance: string }>(`/token/balance/${address}`),
	
	// Liquidity Pool APIs
	liquidityPool: (fee: number) => get<{
		poolAddress: string;
		fee: number;
		token0: string;
		token1: string;
		liquidity: string;
		sqrtPriceX96: string;
		tick: number;
		token0Price: string;
		token1Price: string;
	}>(`/liquidity/pool/${fee}`),
	
	liquidityQuote: (params: {
		tokenIn: string;
		tokenOut: string;
		fee: number;
		amountIn: string;
		exactInput?: boolean;
	}) => get<{
		tokenIn: string;
		tokenOut: string;
		fee: number;
		amountIn: string;
		amountOut: string;
		exactInput: boolean;
	}>(`/liquidity/quote?${new URLSearchParams(params as any).toString()}`),
	
	liquidityPositions: (userAddress: string, positionManager?: string) => get<{
		userAddress: string;
		positions: Array<{
			id: string;
			liquidity: string;
			token0: string;
			token1: string;
			fee: number;
			tickLower: number;
			tickUpper: number;
			amount0: string;
			amount1: string;
			unclaimedFees0: string;
			unclaimedFees1: string;
		}>;
		count: number;
	}>(`/liquidity/positions/${userAddress}${positionManager ? `?positionManager=${positionManager}` : ''}`),
	
	liquidityStats: (poolAddress: string) => get<{
		poolAddress: string;
		totalLiquidity: string;
		currentPrice: string;
		currentTick: number;
		volume24h: string;
		fees24h: string;
	}>(`/liquidity/stats/${poolAddress}`),
	
	airdropInfo: () => get<{ address: string; merkleRoot: string; claimOpen: boolean; firstAmount?: string; firstCap?: number; firstCount?: number }>('/airdrop/info'),
	airdropClaimed: (address: string) => get<{ address: string; claimed: boolean }>(`/airdrop/claimed/${address}`),
	airdropProof: (address: string, amount?: string) => post<{ proof: string[]; amount: string }>(
		'/airdrop/proof',
		{ address, amount }
	),
	airdropClaimRelay: (to: string, amount: string, proof: string[]) => post<{ txHash: string }>(
		'/airdrop/claim',
		{ to, amount, proof }
	),
	airdropClaimFirst: (to: string) => post<{ txHash: string }>(
		'/airdrop/claim-first',
		{ to }
	)
};


