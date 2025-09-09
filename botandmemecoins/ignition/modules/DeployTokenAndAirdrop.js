const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("DeployTokenAndAirdrop", (m) => {
  const name = m.getParameter("name", "My Memecoin");
  const symbol = m.getParameter("symbol", "MEME");
  const totalSupply = m.getParameter("totalSupply", (10n ** 18n) * 1_000_000n);
  const airdropAllocation = m.getParameter("airdropAllocation", (10n ** 18n) * 200_000n);
  const firstAmount = m.getParameter("firstAmount", (10n ** 18n) * 20n);
  const firstCap = m.getParameter("firstCap", 200n);
  const merkleRoot = m.getParameter("merkleRoot", "0x0000000000000000000000000000000000000000000000000000000000000000");
  const owner = m.getAccount(0);

  const token = m.contract("ERC20Memecoin", [name, symbol, totalSupply, owner]);
  const airdrop = m.contract("AirdropMerkle", [token, owner]);

  // Fund the airdrop contract from the owner with the allocation
  m.call(token, "transfer", [airdrop, airdropAllocation], { from: owner });

  // Configure first-come claim parameters
  m.call(airdrop, "setFirstClaim", [firstAmount, firstCap], { from: owner });

  // Optionally set the merkle root if provided (non-zero)
  m.call(airdrop, "setRoot", [merkleRoot], { from: owner });

  return { token, airdrop };
});


