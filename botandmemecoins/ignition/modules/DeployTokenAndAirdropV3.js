const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("DeployTokenAndAirdropV3", (m) => {
  const owner = m.getAccount(0);
  
  // Token parameters
  const tokenName = m.getParameter("tokenName", "COSMIC");
  const tokenSymbol = m.getParameter("tokenSymbol", "COSMIC");
  const totalSupply = m.getParameter("totalSupply", (10n ** 18n) * 1000000n); // 1,000,000 COSMIC
  
  // Airdrop parameters
  const merkleRoot = m.getParameter("merkleRoot", "0x0000000000000000000000000000000000000000000000000000000000000000");
  const firstAmount = m.getParameter("firstAmount", (10n ** 18n) * 20n); // 20 COSMIC
  const firstCap = m.getParameter("firstCap", 200n); // First 200 wallets
  
  // Deploy token
  const token = m.contract("ERC20Memecoin", [tokenName, tokenSymbol, totalSupply, owner]);
  
  // Deploy airdrop
  const airdrop = m.contract("AirdropMerkle", [token, owner]);
  
  // Transfer tokens to airdrop contract
  m.call(token, "transfer", [airdrop, totalSupply], { from: owner });
  
  // Configure first-come airdrop
  m.call(airdrop, "setFirstClaim", [firstAmount, firstCap], { from: owner });
  
  return { token, airdrop };
});
