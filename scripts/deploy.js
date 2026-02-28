import hre from "hardhat";
import fs from "fs";

async function main() {
    const [deployer] = await hre.ethers.getSigners();
    console.log("🏗️  Deploying Monad-City contracts with:", deployer.address);
    console.log("💰 Balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "MON");

    // Deploy CityFactory
    console.log("\n📦 Deploying CityFactory...");
    const CityFactory = await hre.ethers.getContractFactory("CityFactory");
    const cityFactory = await CityFactory.deploy();
    await cityFactory.waitForDeployment();
    const factoryAddr = await cityFactory.getAddress();
    console.log("✅ CityFactory deployed to:", factoryAddr);

    // Create Agents
    console.log("\n🤖 Creating Agents...");

    const agentConfigs = [
        { name: "The Mayor", role: 0 },
        { name: "The Grid", role: 1 },
        { name: "The Sentinel", role: 2 },
        { name: "Citizen Alpha", role: 3 },
        { name: "Citizen Beta", role: 3 },
    ];

    const agentAddresses = [];

    for (const config of agentConfigs) {
        const tx = await cityFactory.createAgent(config.name, config.role);
        const receipt = await tx.wait();

        const event = receipt.logs.find(log => {
            try {
                return cityFactory.interface.parseLog(log)?.name === "AgentCreated";
            } catch { return false; }
        });

        if (event) {
            const parsed = cityFactory.interface.parseLog(event);
            const agentAddr = parsed.args[0];
            agentAddresses.push(agentAddr);
            console.log(`  ✅ ${config.name} (Role: ${config.role}) → ${agentAddr}`);
        }
    }

    // Fund agents
    console.log("\n💸 Funding agents...");
    for (let i = 0; i < agentAddresses.length; i++) {
        const amount = hre.ethers.parseEther("0.01");
        const tx = await deployer.sendTransaction({
            to: agentAddresses[i],
            value: amount
        });
        await tx.wait();
        console.log(`  💰 Sent 0.01 MON to ${agentConfigs[i].name}`);
    }

    const deployInfo = {
        network: hre.network.name,
        deployer: deployer.address,
        cityFactory: factoryAddr,
        agents: agentConfigs.map((config, i) => ({
            name: config.name,
            role: config.role,
            address: agentAddresses[i]
        })),
        timestamp: new Date().toISOString()
    };

    console.log("\n📋 Deployment Summary:");
    console.log(JSON.stringify(deployInfo, null, 2));
    fs.writeFileSync("deployment.json", JSON.stringify(deployInfo, null, 2));
    console.log("\n💾 Saved to deployment.json");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Deployment failed:", error);
        process.exit(1);
    });
