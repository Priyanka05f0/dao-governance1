const fs = require("fs");

async function main() {
  const Token = await ethers.getContractFactory("GovernanceToken");
  const token = await Token.deploy();
  await token.waitForDeployment();

  const Governor = await ethers.getContractFactory("MyGovernor");
  const governor = await Governor.deploy(token.target);
  await governor.waitForDeployment();

  const addresses = {
    TOKEN_ADDRESS: token.target,
    GOVERNOR_ADDRESS: governor.target,
  };

  fs.writeFileSync(
    "./frontend/src/contract-addresses.json",
    JSON.stringify(addresses, null, 2)
  );

  console.log("Deployed:", addresses);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});