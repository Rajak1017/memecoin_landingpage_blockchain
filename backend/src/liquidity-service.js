import { ethers } from 'ethers';

// Uniswap V3 Factory and Pool addresses
const UNISWAP_V3_FACTORY = '0x1F98431c8aD98523631AE4a59f267346ea31F984';
const UNISWAP_V3_QUOTER = '0xb27308f9F90D607463bb33eA1BeBb41C27CE5AB6';
const WETH9 = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2';

// Uniswap V3 Factory ABI (minimal)
const FACTORY_ABI = [
  'function getPool(address tokenA, address tokenB, uint24 fee) external view returns (address pool)',
  'function createPool(address tokenA, address tokenB, uint24 fee) external returns (address pool)'
];

// Uniswap V3 Pool ABI (minimal)
const POOL_ABI = [
  'function token0() external view returns (address)',
  'function token1() external view returns (address)',
  'function fee() external view returns (uint24)',
  'function tickSpacing() external view returns (int24)',
  'function maxLiquidityPerTick() external view returns (uint128)',
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)',
  'function liquidity() external view returns (uint128)',
  'function positions(bytes32 key) external view returns (uint128 _liquidity, uint256 feeGrowthInside0LastX128, uint256 feeGrowthInside1LastX128, uint128 tokensOwed0, uint128 tokensOwed1)',
  'function mint(address recipient, int24 tickLower, int24 tickUpper, uint128 amount, bytes data) external payable returns (uint256 amount0, uint256 amount1)',
  'function collect(address recipient, int24 tickLower, int24 tickUpper, uint128 amount0Requested, uint128 amount1Requested) external payable returns (uint128 amount0, uint128 amount1)',
  'function burn(int24 tickLower, int24 tickUpper, uint128 amount) external returns (uint256 amount0, uint256 amount1)',
  'function swap(address recipient, bool zeroForOne, int256 amountSpecified, uint160 sqrtPriceLimitX96, bytes data) external payable returns (int256 amount0, int256 amount1)'
];

// Uniswap V3 Quoter ABI (minimal)
const QUOTER_ABI = [
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint24 fee, uint256 amountIn, uint160 sqrtPriceLimitX96) external returns (uint256 amountOut)',
  'function quoteExactOutputSingle(address tokenIn, address tokenOut, uint24 fee, uint256 amountOut, uint160 sqrtPriceLimitX96) external returns (uint256 amountIn)'
];

// NonfungiblePositionManager ABI (minimal)
const POSITION_MANAGER_ABI = [
  'function positions(uint256 tokenId) external view returns (uint96 nonce, address operator, address token0, address token1, uint24 fee, int24 tickLower, int24 tickUpper, uint128 liquidity, uint256 feeGrowthInside0LastX128, uint256 feeGrowthInside1LastX128, uint128 tokensOwed0, uint128 tokensOwed1)',
  'function tokenOfOwnerByIndex(address owner, uint256 index) external view returns (uint256)',
  'function balanceOf(address owner) external view returns (uint256)',
  'function mint(tuple(address token0, address token1, uint24 fee, int24 tickLower, int24 tickUpper, uint256 amount0Desired, uint256 amount1Desired, uint256 amount0Min, uint256 amount1Min, address recipient, uint256 deadline) params) external payable returns (uint256 tokenId, uint128 liquidity, uint256 amount0, uint256 amount1)',
  'function increaseLiquidity(tuple(uint256 tokenId, uint256 amount0Desired, uint256 amount1Desired, uint256 amount0Min, uint256 amount1Min, uint256 deadline) params) external payable returns (uint128 liquidity, uint256 amount0, uint256 amount1)',
  'function decreaseLiquidity(tuple(uint256 tokenId, uint128 liquidity, uint256 amount0Min, uint256 amount1Min, uint256 deadline) params) external payable returns (uint256 amount0, uint256 amount1)',
  'function collect(tuple(uint256 tokenId, address recipient, uint128 amount0Max, uint128 amount1Max) params) external payable returns (uint256 amount0, uint256 amount1)',
  'function burn(uint256 tokenId) external payable'
];

class LiquidityService {
  constructor(provider, signer = null) {
    this.provider = provider;
    this.signer = signer;
    
    // Initialize contracts
    this.factory = new ethers.Contract(UNISWAP_V3_FACTORY, FACTORY_ABI, provider);
    this.quoter = new ethers.Contract(UNISWAP_V3_QUOTER, QUOTER_ABI, provider);
  }

  /**
   * Get pool address for a token pair
   */
  async getPoolAddress(tokenA, tokenB, fee) {
    try {
      // Sort tokens to match Uniswap convention
      const [token0, token1] = tokenA.toLowerCase() < tokenB.toLowerCase() ? [tokenA, tokenB] : [tokenB, tokenA];
      
      const poolAddress = await this.factory.getPool(token0, token1, fee);
      return poolAddress !== ethers.ZeroAddress ? poolAddress : null;
    } catch (error) {
      console.error('Error getting pool address:', error);
      return null;
    }
  }

  /**
   * Get pool information
   */
  async getPoolInfo(poolAddress) {
    try {
      const pool = new ethers.Contract(poolAddress, POOL_ABI, this.provider);
      
      const [token0, token1, fee, liquidity, slot0] = await Promise.all([
        pool.token0(),
        pool.token1(),
        pool.fee(),
        pool.liquidity(),
        pool.slot0()
      ]);

      const sqrtPriceX96 = slot0[0];
      const tick = slot0[1];

      // Calculate prices
      const token0Price = this.calculatePrice(sqrtPriceX96, token0, token1);
      const token1Price = this.calculatePrice(sqrtPriceX96, token1, token0);

      return {
        token0,
        token1,
        fee: Number(fee),
        liquidity: liquidity.toString(),
        sqrtPriceX96: sqrtPriceX96.toString(),
        tick: Number(tick),
        token0Price: token0Price.toString(),
        token1Price: token1Price.toString()
      };
    } catch (error) {
      console.error('Error getting pool info:', error);
      return null;
    }
  }

  /**
   * Calculate token price from sqrtPriceX96
   */
  calculatePrice(sqrtPriceX96, tokenIn, tokenOut) {
    try {
      const Q96 = ethers.BigNumber.from(2).pow(96);
      const price = ethers.BigNumber.from(sqrtPriceX96).mul(sqrtPriceX96).mul(ethers.BigNumber.from(10).pow(18)).div(Q96).div(Q96);
      return price;
    } catch (error) {
      console.error('Error calculating price:', error);
      return ethers.BigNumber.from(0);
    }
  }

  /**
   * Get quote for swapping tokens
   */
  async getQuote(tokenIn, tokenOut, fee, amountIn, exactInput = true) {
    try {
      if (exactInput) {
        const amountOut = await this.quoter.quoteExactInputSingle(
          tokenIn,
          tokenOut,
          fee,
          amountIn,
          0
        );
        return amountOut.toString();
      } else {
        const amountIn = await this.quoter.quoteExactOutputSingle(
          tokenIn,
          tokenOut,
          fee,
          amountIn,
          0
        );
        return amountIn.toString();
      }
    } catch (error) {
      console.error('Error getting quote:', error);
      return '0';
    }
  }

  /**
   * Get user's liquidity positions
   */
  async getUserPositions(userAddress, positionManagerAddress) {
    try {
      if (!positionManagerAddress) {
        // Return mock data for demo
        return [
          {
            id: "1",
            liquidity: "1000000000000000000",
            token0: "0x...", // COSMIC token address
            token1: WETH9,
            fee: 3000,
            tickLower: -887220,
            tickUpper: 887220,
            amount0: "1000000000000000000000", // 1000 COSMIC
            amount1: "1000000000000000000", // 1 ETH
            unclaimedFees0: "0",
            unclaimedFees1: "0"
          }
        ];
      }

      const positionManager = new ethers.Contract(positionManagerAddress, POSITION_MANAGER_ABI, this.provider);
      const balance = await positionManager.balanceOf(userAddress);
      
      const positions = [];
      for (let i = 0; i < balance; i++) {
        try {
          const tokenId = await positionManager.tokenOfOwnerByIndex(userAddress, i);
          const position = await positionManager.positions(tokenId);
          
          positions.push({
            id: tokenId.toString(),
            liquidity: position.liquidity.toString(),
            token0: position.token0,
            token1: position.token1,
            fee: Number(position.fee),
            tickLower: Number(position.tickLower),
            tickUpper: Number(position.tickUpper),
            amount0: "0", // Would need to calculate from liquidity
            amount1: "0", // Would need to calculate from liquidity
            unclaimedFees0: position.tokensOwed0.toString(),
            unclaimedFees1: position.tokensOwed1.toString()
          });
        } catch (error) {
          console.error(`Error getting position ${i}:`, error);
        }
      }
      
      return positions;
    } catch (error) {
      console.error('Error getting user positions:', error);
      return [];
    }
  }

  /**
   * Calculate optimal liquidity amounts for a given price range
   */
  calculateOptimalLiquidity(amount0Desired, amount1Desired, priceRange, currentPrice) {
    try {
      // This is a simplified calculation
      // In production, you'd use the Uniswap V3 SDK for precise calculations
      
      const { lower, upper } = priceRange;
      const lowerPrice = ethers.parseUnits(lower, 18);
      const upperPrice = ethers.parseUnits(upper, 18);
      
      if (lowerPrice >= upperPrice) {
        throw new Error('Lower price must be less than upper price');
      }

      // Simplified liquidity calculation
      const liquidity0 = amount0Desired.mul(upperPrice).div(upperPrice.sub(lowerPrice));
      const liquidity1 = amount1Desired.mul(lowerPrice).div(upperPrice.sub(lowerPrice));
      
      return {
        liquidity: liquidity0.lt(liquidity1) ? liquidity0 : liquidity1,
        amount0: amount0Desired,
        amount1: amount1Desired
      };
    } catch (error) {
      console.error('Error calculating optimal liquidity:', error);
      return null;
    }
  }

  /**
   * Get pool statistics
   */
  async getPoolStats(poolAddress) {
    try {
      const pool = new ethers.Contract(poolAddress, POOL_ABI, this.provider);
      
      const [liquidity, slot0] = await Promise.all([
        pool.liquidity(),
        pool.slot0()
      ]);

      return {
        totalLiquidity: liquidity.toString(),
        currentPrice: slot0[0].toString(),
        currentTick: Number(slot0[1]),
        volume24h: "0", // Would need to query events
        fees24h: "0"    // Would need to query events
      };
    } catch (error) {
      console.error('Error getting pool stats:', error);
      return null;
    }
  }
}

export default LiquidityService;
