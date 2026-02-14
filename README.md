# DAO Governance System

## Project Summary

In this project, I implemented a complete DAO Governance system using:
- Solidity (OpenZeppelin ERC20Votes + Governor)
- Hardhat
- React (Vite)
- Ethers.js
- Docker & Docker Compose

The system supports:
- ERC20Votes token
- Delegation-based voting power
- Snapshot voting
- Quorum enforcement
- Full proposal lifecycle
- Dockerized deployment (single command setup)
- Everything runs using Docker. No manual contract deployment is required.

---

## 1️. How To Run The Project

### Step 1 – Start Docker Desktop

Make sure Docker Desktop is running.

### Step 2 – Build and Start Containers

From the root folder:
```bash
docker-compose up --build
```
This command will:
- Start Hardhat node (port 8545)
- Compile contracts
- Deploy GovernanceToken
- Deploy MyGovernor
- Start React frontend (port 5173)

Frontend URL:
```
http://localhost:5173
```
### Step 3 – Stop Containers
```bash
docker-compose down
```
## 2️. MetaMask Setup (Required)

Add Hardhat Network manually:
- Network Name: Hardhat
- RPC URL: http://localhost:8545
- Chain ID: 31337
- Currency Symbol: ETH
Import Account #0 private key from Docker logs.

⚠ Important:
If MetaMask is not on Chain ID 31337, voting will fail.

## 3️. Smart Contracts

### GovernanceToken.sol

ERC20 token
- Inherits from ERC20Votes
- Supports delegation
- Snapshot-based voting
- Emits DelegateChanged event
Voting power is determined at snapshot block

### MyGovernor.sol

Built using OpenZeppelin Governor
- Enforces proposal threshold
- Enforces quorum percentage
- Supports proposal lifecycle
- Allows execution only after success
Proposal states:
- Pending
- Active
- Defeated
- Succeeded
- Executed

## 4️. How To Verify Using Hardhat Console

Open Hardhat console inside container:
```bash
docker exec -it hardhat-node sh
npx hardhat console --network localhost
```
### 4.1 Get Contracts
```JavaScript
const token = await ethers.getContractAt(
  "GovernanceToken",
  "TOKEN_ADDRESS"
)

const governor = await ethers.getContractAt(
  "MyGovernor",
  "GOVERNOR_ADDRESS"
)

const [signer] = await ethers.getSigners()
```
Replace addresses with deployed ones from Docker logs.

### 4.2 Delegate Voting Power (Required Before Voting)
```JavaScript
await token.delegate(signer.address)
```

### 4.3 Create Proposal
```JavaScript
await governor.propose(
  [signer.address],
  [0],
  ["0x"],
  "Sample Proposal"
)
```

### 4.4 Get Proposal ID
```JavaScript
const events = await governor.queryFilter(
  governor.filters.ProposalCreated()
)

const proposalId = events[events.length - 1].args.proposalId
```

### 4.5 Mine Blocks (Move From Pending → Active)
```JavaScript
await network.provider.send("hardhat_mine", ["0x5"])

Check state:

await governor.state(proposalId)
```
State 1 = Active

### 4.6 Cast Vote
```JavaScript
await governor.castVote(proposalId, 1)
```
Vote types:
- 0 = Against
- 1 = For
- 2 = Abstain


### 4.7 Mine Blocks Until Voting Ends
```JavaScript
await network.provider.send("hardhat_mine", ["0x5000"])
```

### 4.8 Execute Proposal (If Successful)
```JavaScript
await governor.execute(
  [signer.address],
  [0],
  ["0x"],
  ethers.id("Sample Proposal")
)
```
Check final state:
```JavaScript
await governor.state(proposalId)
```
7 = Executed

## 5️. Frontend Features

Frontend is built using React + Vite.
Features:
- Connect Wallet button
- Displays connected address
- Fetches proposals from blockchain
- Displays proposal status
- Voting buttons only visible when proposal is Active
- Auto refresh after voting
Required test IDs implemented:
- data-testid="connect-wallet-button"
- data-testid="user-address"
- data-testid="proposal-list-item"
- data-testid="vote-for-button"
- data-testid="vote-against-button"
- data-testid="vote-abstain-button"

## 6️. Docker Structure
```
dao-governance1/
│
├── contracts/
├── scripts/
├── frontend/
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
└── .env.example
```

## 7️. Important Notes

- After restarting Docker, contracts redeploy automatically.
- Proposal IDs change after restart (expected behavior).
- Delegation is mandatory before voting.
- Voting only works during Active state.
- Quorum must be reached for proposal success.
- Execution fails if proposal is not Succeeded.


## 8️. What I Tested

- Token delegation works
- Snapshot voting power works correctly
- Proposal lifecycle transitions correctly
- Quorum enforcement works
- Execution only allowed after success
- Docker restart works without errors
- Frontend syncs with blockchain correctly

## 9️. Conclusion

This project successfully implements:
- ERC20Votes token
- Snapshot-based governance
- Proposal lifecycle
- Quorum enforcement
- Delegation mechanism
- Full Dockerized setup
- React frontend integration

All required task specifications are implemented and verified.