# PulseVote: Multi-Wallet Live Poll (Stellar Level 2)

Building on White Belt skills, this project implements Stellar Level 2 with:

- Multi-wallet integration
- Smart contract deployment on testnet
- Real-time event listening and state synchronization

## Level 2 Focus

Focus: Multi-wallet integration, smart contract deployment, and real-time data synchronization.

By completing this level, this project demonstrates:

- StellarWalletsKit implementation
- Error handling for wallet not found, transaction rejected, and insufficient balance
- Deploying a contract to testnet
- Calling contract functions from the frontend
- Reading and writing data to a contract
- Event listening and state synchronization
- Transaction status tracking (pending/success/fail)

At the end of the monthly review period, selected winners receive prizes based on submission quality, and each winner receives $10.

## Requirements Checklist

This project includes all required Level 2 items:

- [x] 3 error types handled
- [x] Contract deployed on testnet
- [x] Contract called from frontend
- [x] Transaction status visible
- [x] Minimum 2 meaningful commits
- [x] Deliverable: multi-wallet app with deployed contract and real-time event integration

## Project Structure

- `contracts/live_poll`: Soroban contract (Rust)
- `frontend`: Vite + React + TypeScript app
- `scripts/deploy_contract.sh`: helper deploy script (bash)

## Build and Deploy

Prerequisites:

- Rust toolchain installed
- Stellar CLI installed and configured
- A funded testnet identity alias in Stellar CLI (example: `alice`)

### Option A: PowerShell (Windows)

Use this if `bash` is not installed:

```powershell
cd contracts\live_poll
cargo test
cd ..\..

stellar contract build --optimize --package live_poll --manifest-path contracts/live_poll/Cargo.toml
stellar contract deploy --wasm contracts/live_poll/target/wasm32v1-none/release/live_poll.wasm --source alice --network testnet
```

### Option B: Bash script

```bash
cd contracts/live_poll
cargo test
cd ../..
chmod +x scripts/deploy_contract.sh
./scripts/deploy_contract.sh alice
```

The deploy output prints the contract ID. Add that value to frontend environment config.

## Frontend Setup

```bash
cd frontend
cp .env.example .env
# Set VITE_CONTRACT_ID to your deployed contract ID
npm install
npm run dev
```

## Current Testnet Deployment Evidence

- Deployed contract ID: `CC2EAZGHV6V62VTUHJGO6HDH2VZQ75QZHFVYRZOHVBOHB6IIC3J7IFYQ`
- Deploy transaction: https://stellar.expert/explorer/testnet/tx/1b58e053d1a5a73355c06af09bed8d97a3e447bb86242d8661e93453ed5dc2b1
- Contract page: https://lab.stellar.org/r/testnet/contract/CC2EAZGHV6V62VTUHJGO6HDH2VZQ75QZHFVYRZOHVBOHB6IIC3J7IFYQ

## Screenshots (Updated)

Project screenshots:

- Lab contract view: [lab_stellar.png](lab_stellar.png)
- Stellar Expert transaction/deployment view: [stellar_expert.png](stellar_expert.png)

## Notes

- Network passphrase in frontend config: `Test SDF Network ; September 2015`
- Wallet availability depends on installed wallet extensions/apps
- If the source account is not funded, write operations can fail with insufficient-balance style errors
