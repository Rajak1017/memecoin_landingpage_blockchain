import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { ethers } from 'ethers';
import keccak256 from 'keccak256';
import { MerkleTree } from 'merkletreejs';
import fs from 'fs';
import path from 'path';
import LiquidityService from './liquidity-service.js';

const app = express();
app.use(cors());
app.use(express.json());

// ENV
const PORT = process.env.PORT || 3001;
const RPC_URL = process.env.RPC_URL || process.env.SEPOLIA_RPC_URL || 'http://127.0.0.1:8545';
const PRIVATE_KEY = process.env.PRIVATE_KEY || '';
const TOKEN_ADDRESS = process.env.TOKEN_ADDRESS || '';
const AIRDROP_ADDRESS = process.env.AIRDROP_ADDRESS || '';

// Constants
const WETH9 = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'; // WETH on mainnet

console.log('🔧 ===== BACKEND CONFIGURATION =====');
console.log('🔧 PORT:', PORT);
console.log('🔧 RPC_URL:', RPC_URL);
console.log('🔧 PRIVATE_KEY:', PRIVATE_KEY ? `${PRIVATE_KEY.substring(0, 10)}...` : 'NOT SET');
console.log('🔧 TOKEN_ADDRESS:', TOKEN_ADDRESS);
console.log('🔧 AIRDROP_ADDRESS:', AIRDROP_ADDRESS);
console.log('🔧 ===== END CONFIGURATION =====');

// Load ABIs from Hardhat artifacts
const artifactsRoot = path.resolve(process.cwd(), '../botandmemecoins/artifacts/contracts');
function loadAbi(contract, file) {
  const p = path.join(artifactsRoot, contract, `${file}.json`);
  return JSON.parse(fs.readFileSync(p, 'utf8')).abi;
}

const tokenAbi = loadAbi('ERC20Memecoin.sol', 'ERC20Memecoin');
const airdropAbi = loadAbi('AirdropMerkle.sol', 'AirdropMerkle');

// Provider and signer
const provider = new ethers.JsonRpcProvider(RPC_URL);
const signer = PRIVATE_KEY ? new ethers.Wallet(PRIVATE_KEY, provider) : null;

// Initialize liquidity service
const liquidityService = new LiquidityService(provider, signer);

// Contracts
function getToken() {
  if (!TOKEN_ADDRESS) throw new Error('TOKEN_ADDRESS not set');
  return new ethers.Contract(TOKEN_ADDRESS, tokenAbi, signer ?? provider);
}
function getAirdrop() {
  if (!AIRDROP_ADDRESS) throw new Error('AIRDROP_ADDRESS not set');
  return new ethers.Contract(AIRDROP_ADDRESS, airdropAbi, signer ?? provider);
}

// Optional: load airdrop list from data/airdrop.json
// Format: [ [address, amountString], ... ]
let airdropList = [];
try {
  const listPath = path.resolve(process.cwd(), 'data/airdrop.json');
  if (fs.existsSync(listPath)) {
    airdropList = JSON.parse(fs.readFileSync(listPath, 'utf8'));
  }
} catch {}

function buildMerkleTree(list) {
  const coder = ethers.AbiCoder.defaultAbiCoder();
  const innerLeaves = list.map(([addr, amt]) => keccak256(coder.encode(["address","uint256"], [addr, amt])));
  const leaves = innerLeaves.map((inner) => keccak256(Buffer.from(inner)));
  const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
  return { tree, leaves };
}

// Routes
app.get('/', (_req, res) => {
  res.json({
    ok: true,
    message: 'Memecoin backend running',
    endpoints: [
      'GET /health',
      'GET /config',
      'GET /token/info',
      'GET /token/metadata',
      'GET /token/balance/:address',
      'GET /liquidity/pool/:fee',
      'GET /liquidity/quote',
      'GET /liquidity/positions/:userAddress',
      'GET /liquidity/stats/:poolAddress',
      'GET /airdrop/info',
      'GET /airdrop/claimed/:address',
      'POST /airdrop/set-root',
      'POST /airdrop/toggle',
      'POST /airdrop/configure-first',
      'POST /airdrop/proof',
      'POST /airdrop/claim',
      'POST /airdrop/claim-first',
      'POST /airdrop/claim-for'
    ]
  });
});
app.get('/health', (_req, res) => res.json({ ok: true }));

app.get('/config', async (_req, res) => {
  // Do not depend on RPC here to avoid 500s when node is down
  let chainId = null;
  // Optional: allow static CHAIN_ID from env
  if (process.env.CHAIN_ID) {
    const n = Number(process.env.CHAIN_ID);
    if (!Number.isNaN(n)) chainId = n;
  }
  res.json({ tokenAddress: TOKEN_ADDRESS, airdropAddress: AIRDROP_ADDRESS, chainId });
});

app.get('/token/info', async (_req, res) => {
  try {
    const token = getToken();
    const [name, symbol, decimals, totalSupply] = await Promise.all([
      token.name(), token.symbol(), token.decimals(), token.totalSupply()
    ]);
    const safeDecimals = typeof decimals === 'bigint' ? Number(decimals) : Number(decimals);
    
    // Get the logo URL - try multiple sources for reliability
    let logoUrl = process.env.LOGO_URL;
    if (!logoUrl) {
      const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      logoUrl = `${baseUrl}/coin_logo.png`;
    }
    
    res.json({ 
      address: TOKEN_ADDRESS, 
      name: String(name), 
      symbol: String(symbol), 
      decimals: safeDecimals, 
      totalSupply: totalSupply.toString(),
      logo: logoUrl
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Token metadata endpoint specifically for wallets
app.get('/token/metadata', async (_req, res) => {
  try {
    const token = getToken();
    const [name, symbol, decimals] = await Promise.all([
      token.name(), token.symbol(), token.decimals()
    ]);
    
    // Get the logo URL - try multiple sources for reliability
    let logoUrl = process.env.LOGO_URL;
    if (!logoUrl) {
      const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      logoUrl = `${baseUrl}/coin_logo.png`;
    }
    
    // Return metadata in a format that wallets expect
    res.json({
      name: String(name),
      symbol: String(symbol),
      decimals: Number(decimals),
      logo: logoUrl,
      description: "COSMIC - The ultimate memecoin experience",
      website: process.env.FRONTEND_URL || "https://cosmic.com",
      social: {
        twitter: "https://twitter.com/cosmic",
        telegram: "https://t.me/cosmic"
      }
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Liquidity Pool Endpoints
app.get('/liquidity/pool/:fee', async (req, res) => {
  try {
    const fee = parseInt(req.params.fee);
    if (!TOKEN_ADDRESS) {
      return res.status(400).json({ error: 'TOKEN_ADDRESS not configured' });
    }

    // Get pool address for COSMIC/ETH pair
    const poolAddress = await liquidityService.getPoolAddress(TOKEN_ADDRESS, WETH9, fee);
    
    if (!poolAddress) {
      return res.status(404).json({ error: 'Pool not found for this fee tier' });
    }

    // Get pool information
    const poolInfo = await liquidityService.getPoolInfo(poolAddress);
    
    if (!poolInfo) {
      return res.status(500).json({ error: 'Failed to get pool information' });
    }

    res.json({
      poolAddress,
      fee,
      ...poolInfo
    });
  } catch (e) {
    console.error('Error getting pool info:', e);
    res.status(500).json({ error: e.message });
  }
});

app.get('/liquidity/quote', async (req, res) => {
  try {
    const { tokenIn, tokenOut, fee, amountIn, exactInput } = req.query;
    
    if (!tokenIn || !tokenOut || !fee || !amountIn) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const quote = await liquidityService.getQuote(
      tokenIn,
      tokenOut,
      parseInt(fee),
      amountIn,
      exactInput !== 'false'
    );

    res.json({
      tokenIn,
      tokenOut,
      fee: parseInt(fee),
      amountIn,
      amountOut: quote,
      exactInput: exactInput !== 'false'
    });
  } catch (e) {
    console.error('Error getting quote:', e);
    res.status(500).json({ error: e.message });
  }
});

app.get('/liquidity/positions/:userAddress', async (req, res) => {
  try {
    const { userAddress } = req.params;
    const { positionManager } = req.query;
    
    const positions = await liquidityService.getUserPositions(userAddress, positionManager);
    
    res.json({
      userAddress,
      positions,
      count: positions.length
    });
  } catch (e) {
    console.error('Error getting user positions:', e);
    res.status(500).json({ error: e.message });
  }
});

app.get('/liquidity/stats/:poolAddress', async (req, res) => {
  try {
    const { poolAddress } = req.params;
    
    const stats = await liquidityService.getPoolStats(poolAddress);
    
    if (!stats) {
      return res.status(404).json({ error: 'Pool stats not found' });
    }

    res.json({
      poolAddress,
      ...stats
    });
  } catch (e) {
    console.error('Error getting pool stats:', e);
    res.status(500).json({ error: e.message });
  }
});

app.get('/token/balance/:address', async (req, res) => {
  try {
    const token = getToken();
    const bal = await token.balanceOf(req.params.address);
    res.json({ address: req.params.address, balance: bal.toString() });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/airdrop/info', async (_req, res) => {
  console.log('🔵 /airdrop/info called');
  try {
    const airdrop = getAirdrop();
    console.log('📋 Airdrop contract instance created');
    
    console.log('📊 Fetching airdrop state...');
    const [root, claimOpen] = await Promise.all([
      airdrop.merkleRoot(), airdrop.claimOpen()
    ]);
    console.log('✅ Basic state fetched:', { root, claimOpen });
    
    let firstAmountStr = undefined;
    let firstCapNum = undefined;
    let firstCountNum = undefined;
    try {
      console.log('📊 Fetching first-come airdrop parameters...');
      const fa = await airdrop.firstAmount();
      const fc = await airdrop.firstCap();
      const fcnt = await airdrop.firstCount();
      firstAmountStr = fa.toString();
      firstCapNum = Number(fc);
      firstCountNum = Number(fcnt);
      console.log('✅ First-come parameters fetched:', { firstAmountStr, firstCapNum, firstCountNum });
    } catch (e) {
      console.log('⚠️ Could not fetch first-come parameters:', e.message);
    }
    
    const response = { address: AIRDROP_ADDRESS, merkleRoot: root, claimOpen, firstAmount: firstAmountStr, firstCap: firstCapNum, firstCount: firstCountNum };
    console.log('📤 Sending response:', response);
    res.json(response);
  } catch (e) {
    console.log('❌ Error in /airdrop/info:', e.message);
    console.log('❌ Full error:', e);
    res.status(500).json({ error: e.message });
  }
});

app.get('/airdrop/claimed/:address', async (req, res) => {
  try {
    const airdrop = getAirdrop();
    const c = await airdrop.claimed(req.params.address);
    res.json({ address: req.params.address, claimed: c });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin endpoints
app.post('/airdrop/set-root', async (req, res) => {
  try {
    if (!signer) throw new Error('No signer configured');
    const { merkleRoot } = req.body;
    const airdrop = getAirdrop();
    const tx = await airdrop.setRoot(merkleRoot);
    const rc = await tx.wait();
    res.json({ txHash: rc.hash });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/airdrop/toggle', async (req, res) => {
  try {
    if (!signer) throw new Error('No signer configured');
    const { open } = req.body;
    const airdrop = getAirdrop();
    const tx = await airdrop.toggleClaim(!!open);
    const rc = await tx.wait();
    res.json({ txHash: rc.hash });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Configure first-come-first-serve claim values (amount in wei string, cap as number)
app.post('/airdrop/configure-first', async (req, res) => {
  try {
    if (!signer) throw new Error('No signer configured');
    const { amount, cap } = req.body;
    const airdrop = getAirdrop();
    const tx = await airdrop.setFirstClaim(amount, cap);
    const rc = await tx.wait();
    res.json({ txHash: rc.hash });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Generate a merkle proof for a user from the loaded airdrop list
app.post('/airdrop/proof', async (req, res) => {
  try {
    const { address, amount } = req.body;
    const list = airdropList.length ? airdropList : [];
    if (!list.length) return res.status(200).json({ proof: [], amount: "0" });
    let matchedAmount = amount;
    if (!matchedAmount) {
      const found = list.find(([addr]) => String(addr).toLowerCase() === String(address).toLowerCase());
      if (!found) return res.status(404).json({ error: 'Address not in airdrop list' });
      matchedAmount = found[1];
    }
    const { tree } = buildMerkleTree(list);
    const coder = ethers.AbiCoder.defaultAbiCoder();
    const inner = keccak256(coder.encode(["address","uint256"], [address, matchedAmount]));
    const leaf = keccak256(Buffer.from(inner));
    const proof = tree.getHexProof(leaf);
    res.json({ proof, amount: matchedAmount });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Relay a claim (server pays gas). Use cautiously.
app.post('/airdrop/claim', async (req, res) => {
  try {
    if (!signer) throw new Error('No signer configured');
    const { amount, proof, to } = req.body;
    const airdrop = getAirdrop();
    const tx = to ? await airdrop.claimFor(to, amount, proof) : await airdrop.claim(amount, proof);
    const rc = await tx.wait();
    res.json({ txHash: rc.hash });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Relay first-come-first-serve claim
app.post('/airdrop/claim-first', async (req, res) => {
  console.log('🔵 ===== /airdrop/claim-first START =====');
  console.log('🔵 Request body:', JSON.stringify(req.body, null, 2));
  console.log('🔵 Request headers:', req.headers);
  
  try {
    console.log('🔵 Step 1: Checking signer configuration...');
    if (!signer) {
      console.log('❌ No signer configured');
      throw new Error('No signer configured');
    }
    
    console.log('🔵 Step 2: Getting signer address...');
    const signerAddress = await signer.getAddress();
    console.log('✅ Signer configured, address:', signerAddress);
    
    console.log('🔵 Step 3: Extracting request parameters...');
    const { to } = req.body;
    console.log('📝 Claim request - to address:', to);
    console.log('📝 Request body parsed:', { to });
    
    console.log('🔵 Step 4: Creating airdrop contract instance...');
    const airdrop = getAirdrop();
    console.log('📋 Airdrop contract instance created');
    console.log('📋 Contract address:', airdrop.target);
    
    console.log('🔵 Step 5: Checking airdrop state before claiming...');
    try {
      console.log('🔵 Step 5a: Fetching claimOpen...');
      const claimOpen = await airdrop.claimOpen();
      console.log('✅ claimOpen fetched:', claimOpen.toString());
      
      console.log('🔵 Step 5b: Fetching firstCount...');
      const firstCount = await airdrop.firstCount();
      console.log('✅ firstCount fetched:', firstCount.toString());
      
      console.log('🔵 Step 5c: Fetching firstCap...');
      const firstCap = await airdrop.firstCap();
      console.log('✅ firstCap fetched:', firstCap.toString());
      
      console.log('🔵 Step 5d: Fetching firstAmount...');
      const firstAmount = await airdrop.firstAmount();
      console.log('✅ firstAmount fetched:', firstAmount.toString());
      
      console.log('📊 Complete airdrop state:', {
        claimOpen: claimOpen.toString(),
        firstCount: firstCount.toString(),
        firstCap: firstCap.toString(),
        firstAmount: firstAmount.toString()
      });
    } catch (stateError) {
      console.log('⚠️ Could not fetch airdrop state:', stateError.message);
      console.log('⚠️ State error details:', stateError);
    }
    
    console.log('🔵 Step 6: Preparing transaction...');
    let tx;
    if (to) {
      console.log('🔄 Calling claimFirstFor for address:', to);
      console.log('🔄 Contract method: airdrop.claimFirstFor(', to, ')');
      tx = await airdrop.claimFirstFor(to);
    } else {
      console.log('🔄 Calling claimFirst (no specific address)');
      console.log('🔄 Contract method: airdrop.claimFirst()');
      tx = await airdrop.claimFirst();
    }
    
    console.log('🔵 Step 7: Transaction sent successfully');
    console.log('📝 Transaction hash:', tx.hash);
    console.log('📝 Transaction details:', {
      hash: tx.hash,
      from: tx.from,
      to: tx.to,
      gasLimit: tx.gasLimit?.toString(),
      gasPrice: tx.gasPrice?.toString()
    });
    
    console.log('🔵 Step 8: Waiting for transaction confirmation...');
    console.log('⏳ This may take a few seconds...');
    const rc = await tx.wait();
    console.log('✅ Transaction confirmed successfully!');
    console.log('✅ Block number:', rc.blockNumber);
    console.log('✅ Gas used:', rc.gasUsed?.toString());
    console.log('✅ Transaction receipt:', {
      hash: rc.hash,
      blockNumber: rc.blockNumber,
      gasUsed: rc.gasUsed?.toString(),
      status: rc.status
    });
    
    console.log('🔵 Step 9: Sending success response...');
    const response = { txHash: rc.hash };
    console.log('📤 Response being sent:', response);
    res.json(response);
    console.log('✅ ===== /airdrop/claim-first SUCCESS =====');
    
  } catch (e) {
    console.log('❌ ===== /airdrop/claim-first ERROR =====');
    console.log('❌ Error message:', e.message);
    console.log('❌ Error name:', e.name);
    console.log('❌ Error stack:', e.stack);
    console.log('❌ Full error object:', JSON.stringify(e, Object.getOwnPropertyNames(e), 2));
    
    // Additional error context
    if (e.code) console.log('❌ Error code:', e.code);
    if (e.reason) console.log('❌ Error reason:', e.reason);
    if (e.method) console.log('❌ Failed method:', e.method);
    if (e.transaction) console.log('❌ Failed transaction:', e.transaction);
    
    res.status(500).json({ 
      error: e.message,
      details: {
        name: e.name,
        code: e.code,
        reason: e.reason
      }
    });
    console.log('❌ ===== /airdrop/claim-first ERROR END =====');
  }
});

// Explicit relayed endpoints if needed
app.post('/airdrop/claim-for', async (req, res) => {
  try {
    if (!signer) throw new Error('No signer configured');
    const { to, amount, proof } = req.body;
    const airdrop = getAirdrop();
    const tx = await airdrop.claimFor(to, amount, proof);
    const rc = await tx.wait();
    res.json({ txHash: rc.hash });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Enable trading on the token contract
app.post('/token/enable-trading', async (req, res) => {
  console.log('🔵 ===== /token/enable-trading START =====');
  try {
    if (!signer) {
      console.log('❌ No signer configured');
      throw new Error('No signer configured');
    }
    
    console.log('🔵 Step 1: Getting signer address...');
    const signerAddress = await signer.getAddress();
    console.log('✅ Signer configured, address:', signerAddress);
    
    console.log('🔵 Step 2: Creating token contract instance...');
    const token = getToken();
    console.log('📋 Token contract instance created');
    console.log('📋 Contract address:', token.target);
    
    console.log('🔵 Step 3: Calling enableTrading...');
    const tx = await token.enableTrading();
    console.log('📝 Transaction sent, hash:', tx.hash);
    
    console.log('🔵 Step 4: Waiting for transaction confirmation...');
    const rc = await tx.wait();
    console.log('✅ Transaction confirmed, block:', rc.blockNumber);
    
    res.json({ txHash: rc.hash, message: 'Trading enabled successfully' });
    console.log('✅ ===== /token/enable-trading SUCCESS =====');
    
  } catch (e) {
    console.log('❌ ===== /token/enable-trading ERROR =====');
    console.log('❌ Error message:', e.message);
    console.log('❌ Full error:', e);
    res.status(500).json({ error: e.message });
    console.log('❌ ===== /token/enable-trading ERROR END =====');
  }
});

// Exclude airdrop contract from trading restrictions
app.post('/token/exclude-airdrop', async (req, res) => {
  console.log('🔵 ===== /token/exclude-airdrop START =====');
  try {
    if (!signer) {
      console.log('❌ No signer configured');
      throw new Error('No signer configured');
    }
    
    console.log('🔵 Step 1: Getting signer address...');
    const signerAddress = await signer.getAddress();
    console.log('✅ Signer configured, address:', signerAddress);
    
    console.log('🔵 Step 2: Creating token contract instance...');
    const token = getToken();
    console.log('📋 Token contract instance created');
    console.log('📋 Contract address:', token.target);
    
    console.log('🔵 Step 3: Excluding airdrop contract...');
    const tx = await token.setExcluded(AIRDROP_ADDRESS, true);
    console.log('📝 Transaction sent, hash:', tx.hash);
    
    console.log('🔵 Step 4: Waiting for transaction confirmation...');
    const rc = await tx.wait();
    console.log('✅ Transaction confirmed, block:', rc.blockNumber);
    
    res.json({ txHash: rc.hash, message: 'Airdrop contract excluded successfully' });
    console.log('✅ ===== /token/exclude-airdrop SUCCESS =====');
    
  } catch (e) {
    console.log('❌ ===== /token/exclude-airdrop ERROR =====');
    console.log('❌ Error message:', e.message);
    console.log('❌ Full error:', e);
    res.status(500).json({ error: e.message });
    console.log('❌ ===== /token/exclude-airdrop ERROR END =====');
  }
});

app.listen(PORT, () => {
  console.log(`Backend listening on :${PORT}`);
});


