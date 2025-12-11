# NFT Marketplace

A full-stack decentralized NFT marketplace built with Next.js, TypeScript, and Web3 technologies. This project demonstrates modern Web3 development practices including blockchain indexing, compliance screening, and real-time data synchronization.

## 🚀 Features

- **NFT Minting**: Create and mint new NFTs using the CakeNFT contract
- **NFT Listing**: List your NFTs for sale on the marketplace with custom pricing
- **NFT Buying**: Purchase NFTs from other users with USDC payments
- **Real-time Indexing**: Automatic blockchain event indexing using rindexer
- **Recently Listed NFTs**: View all actively listed NFTs with real-time updates
- **Compliance Screening**: Integrated Circle compliance API for address screening
- **Wallet Integration**: Connect with MetaMask, Rainbow, and other wallets via WalletConnect
- **GraphQL API**: Query indexed blockchain data through GraphQL
- **PostgreSQL Storage**: Persistent storage for indexed events

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Wagmi** - React Hooks for Ethereum
- **RainbowKit** - Wallet connection UI
- **TanStack Query** - Data fetching and caching
- **Tailwind CSS** - Styling

### Backend & Infrastructure
- **rindexer** - Blockchain event indexing
- **PostgreSQL** - Database for indexed events
- **GraphQL** - API for querying indexed data
- **Circle API** - Compliance screening

### Blockchain
- **Foundry/Anvil** - Local Ethereum development
- **Solidity** - Smart contracts
- **USDC** - Payment token (MockUSDC for testing)

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0.0 or higher)
  ```bash
  node --version
  ```

- **pnpm** (v8.0.0 or higher)
  ```bash
  pnpm --version
  ```

- **Git**
  ```bash
  git --version
  ```

- **Foundry/Anvil**
  ```bash
  anvil --version
  ```

- **Docker** (for PostgreSQL)
  ```bash
  docker --version
  ```

- **rindexer**
  ```bash
  rindexer --version
  ```
  Install from: https://github.com/joshstevens19/rindexer

## 🏗️ Project Structure

```
nft-marketplace/
├── foundry/                 # Smart contracts
│   ├── src/                # Solidity contracts
│   ├── script/             # Deployment scripts
│   └── test/               # Contract tests
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── api/            # API routes
│   │   │   └── compliance/ # Compliance check endpoint
│   │   ├── buy-nft/        # Buy NFT page
│   │   ├── list-nft/       # List NFT page
│   │   └── page.tsx        # Home page
│   ├── components/         # React components
│   ├── hooks/              # Custom React hooks
│   │   ├── useRecentlyListedNFTs.ts
│   │   └── useActiveListings.ts
│   └── utils/              # Utility functions
│       ├── graphql.ts      # GraphQL queries
│       └── formatPrice.ts  # Price formatting
├── postmarketindexer/      # rindexer configuration
│   ├── rindexer.yaml       # Indexer config
│   ├── docker-compose.yml  # PostgreSQL setup
│   └── abis/               # Contract ABIs
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/cyfrin/ts-nft-marketplace-cu
cd nft-marketplace
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# WalletConnect
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id

# GraphQL API
GRAPHQL_API_URL=http://localhost:3001/graphql

# Compliance (optional)
ENABLE_COMPLIANCE_CHECK=false
CIRCLE_API_KEY=TEST_API_KEY:your_key_id:your_secret
```

**Environment Variables Explained:**

- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`: Get from [WalletConnect Cloud](https://cloud.walletconnect.com/)
- `GRAPHQL_API_URL`: GraphQL endpoint for the indexer (default: `http://localhost:3001/graphql`)
- `ENABLE_COMPLIANCE_CHECK`: Set to `true` to enable compliance checks (requires `CIRCLE_API_KEY`)
- `CIRCLE_API_KEY`: Get from [Circle Developer Portal](https://console.circle.com/api-keys)
  - Format: `ENVIRONMENT:KEY_ID:SECRET` (e.g., `TEST_API_KEY:abc123:secret456`)

### 4. Configure Database

Create a `.env` file in `./postmarketindexer/`:

```env
DATABASE_URL=postgresql://postgres:rindexer@localhost:5440/postgres
POSTGRES_PASSWORD=rindexer
```

### 5. Setup MetaMask

#### Add Anvil Network

Add the following network to MetaMask:

- **Network Name**: Anvil
- **RPC URL**: `http://127.0.0.1:8545`
- **Chain ID**: `31337`
- **Currency Symbol**: `ETH`

#### Import Test Accounts

Import these private keys into MetaMask (they have pre-loaded NFTs):

```
Account 0: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
Account 9: 0x2a871d0798f97d79848a013d4936a73bf4cc922c825d33c1cf7073dff6d409c6
```

After running `pnpm anvil`, add this NFT to MetaMask:
- **Contract Address**: `0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0`
- **Token ID**: `0`

## 🚀 Running the Application

The application requires three components running in parallel. Open three terminal windows:

### Terminal 1: Start Anvil (Local Blockchain)

```bash
pnpm anvil
```

This starts a local Ethereum blockchain with pre-loaded state including contracts, tokens, and NFTs.

### Terminal 2: Start Indexer

```bash
pnpm indexer
```

This starts:
- PostgreSQL database (via Docker)
- rindexer indexer service
- GraphQL API server at `http://localhost:3001/graphql`

**Note**: The first run will take time to index historical events.

### Terminal 3: Start Next.js Application

```bash
pnpm run dev
```

The application will be available at `http://localhost:3000`

## 📊 GraphQL API

The indexer provides a GraphQL API for querying indexed blockchain events.

### Endpoints

- **GraphQL API**: `http://localhost:3001/graphql`
- **GraphQL Playground**: `http://localhost:3001/playground`

### Example Query

```graphql
query GetRecentlyListedNFTs {
  allItemListeds(
    orderBy: [BLOCK_NUMBER_DESC]
    first: 10
  ) {
    nodes {
      tokenId
      nftAddress
      price
      seller
      blockNumber
      blockTimestamp
    }
  }
}
```

## 🔌 API Endpoints

### POST `/api/compliance`

Check if an address is compliant using Circle's compliance API.

**Request:**
```json
{
  "address": "0x1bf9ad0cc2ad298c69a2995aa806ee832788218c",
  "chain": "ETH-SEPOLIA"
}
```

**Response:**
```json
{
  "success": true,
  "isApproved": true,
  "data": {
    "address": "0x...",
    "chain": "ETH-SEPOLIA",
    "riskLevel": "LOW"
  },
  "idempotencyKey": "uuid-v4"
}
```

## 🗄️ Database Management

### Reset Indexer Database

If you need to reset the indexer database (e.g., after restarting Anvil):

```bash
cd postmarketindexer
docker-compose down
docker volume rm postmarketindexer_postgres_data
docker-compose up -d
```

Or use the npm script:

```bash
pnpm run reset-indexer
```

**Note**: This will delete all indexed data. The indexer will re-index from the start block.

## 🧪 Testing Addresses

Pre-deployed contracts on Anvil:

- **USDC**: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
- **NFT Marketplace**: `0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512`
- **CakeNFT**: `0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0`
- **MoodNFT**: `0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9`

## 🎯 Key Features Explained

### Real-time NFT Listing

The application uses a custom React hook (`useRecentlyListedNFTs`) that:

- Fetches all `ItemListed`, `ItemBought`, and `ItemCanceled` events
- Filters out NFTs that have been bought or canceled
- Automatically refreshes every 5 seconds
- Uses `useMemo` for efficient data processing

### Compliance Screening

The compliance API:

- Generates unique UUID v4 for each request (idempotency)
- Validates Ethereum addresses
- Supports multiple chains (ETH-SEPOLIA, MATIC-AMOY, etc.)
- Can be disabled via `ENABLE_COMPLIANCE_CHECK` environment variable

### Blockchain Indexing

rindexer automatically:

- Indexes `ItemListed`, `ItemBought`, and `ItemCanceled` events
- Stores data in PostgreSQL
- Provides GraphQL API for queries
- Handles live indexing for new blocks

## 🐛 Troubleshooting

### Indexer shows "RPC has gone back" errors

This happens when Anvil is restarted but the indexer still has data from a higher block number.

**Solution**: Reset the indexer database (see [Database Management](#-database-management))

### GraphQL API not accessible

1. Ensure rindexer is running with `rindexer start all` (not just `rindexer start indexer`)
2. Check that port 3001 is not in use
3. Verify the indexer logs for errors

### Compliance API returns 401

1. Check that `CIRCLE_API_KEY` is set correctly
2. Verify the API key format: `ENVIRONMENT:KEY_ID:SECRET`
3. Ensure the API key is from Circle Developer Portal

### No NFTs showing on homepage

1. Ensure Anvil is running and has state loaded
2. Check that the indexer has finished indexing
3. Verify GraphQL queries are working in the playground
4. Check browser console for errors

## 📚 Additional Resources

- [rindexer Documentation](https://github.com/joshstevens19/rindexer)
- [Wagmi Documentation](https://wagmi.sh/)
- [RainbowKit Documentation](https://www.rainbowkit.com/)
- [Circle API Documentation](https://developers.circle.com/)

## 📝 License

This project is part of the Cyfrin Web3 Full Stack crash course.

## 🤝 Contributing

This is a learning project. Feel free to experiment and extend the functionality!

---

**Happy Building! 🚀**
