// Run with: npm run deploy
// Deploys your contract to Avalanche Fuji and saves the address in a file.

const fs = require("fs");
const { ethers, network } = require("hardhat");
const { getWalletOrExplain } = require("./helpers");

// Block explorer for Fuji (used only to print a link).
const EXPLORER = "https://testnet.snowtrace.io";

// CHANGE THIS: the name must match your contract, for example "LayBy".
// It is used to deploy, and saved so that "npm run interact" finds the same contract.
const CONTRACT_NAME = "Starter";

async function main() {
  const deployer = await getWalletOrExplain();
  if (!deployer) {
    process.exitCode = 1;
    return;
  }
  console.log("Deploying from", deployer.address, "on", network.name);

  const Contract = await ethers.getContractFactory(CONTRACT_NAME);

  // CHANGE THIS: put your contract's constructor arguments inside the brackets.
  const contract = await Contract.deploy("Hello from my team");

  console.log("Waiting for the network to confirm. This takes a few seconds...");
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  const hash = contract.deploymentTransaction().hash;

  console.log("\nDone.");
  console.log("Contract address:           ", address);
  console.log("Deployment transaction hash:", hash);
  console.log("See it on the explorer:     ", `${EXPLORER}/address/${address}`);

  // Save the address so the interact script can find it.
  const file = `deployed.${network.name}.json`;
  fs.writeFileSync(
    file,
    JSON.stringify({ contractName: CONTRACT_NAME, address, deploymentTxHash: hash, network: network.name }, null, 2)
  );
  console.log(`\nSaved to ${file}. Copy the contract address into your README and the submission form.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
