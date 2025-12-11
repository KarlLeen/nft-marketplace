import { useQuery } from "@tanstack/react-query"
import { useMemo } from "react"
import {
    fetchGraphQL,
    GET_ALL_ITEM_LISTED,
    GET_ALL_ITEM_BOUGHT,
    GET_ALL_ITEM_CANCELED,
    ItemListed,
    ItemBought,
    ItemCanceled,
    ItemListedResponse,
    ItemBoughtResponse,
    ItemCanceledResponse,
} from "@/utils/graphql"

/**
 * Interface for a recently listed NFT that is still active (not bought or canceled)
 */
export interface RecentlyListedNFT {
    tokenId: string
    contractAddress: string
    nftAddress: string
    price: string
    seller: string
    blockNumber: string
    txHash: string
    blockTimestamp: string | null
}

/**
 * Type for creating unique NFT keys
 * Format: `${nftAddress.toLowerCase()}-${tokenId}-${network}`
 */
type NFTKey = string

/**
 * Custom hook to fetch and filter recently listed NFTs
 * 
 * This hook:
 * 1. Fetches all ItemListed, ItemBought, and ItemCanceled events from GraphQL
 * 2. Uses useMemo to efficiently filter out NFTs that have been bought or canceled
 * 3. Returns only active listings sorted by most recent first
 * 
 * @returns {Object} Query result with data, loading state, and error state
 * 
 * @example
 * ```tsx
 * const { data: nfts, isLoading, error } = useRecentlyListedNFTs()
 * 
 * if (isLoading) return <Loading />
 * if (error) return <Error message={error.message} />
 * 
 * return nfts.map(nft => <NFTBox key={nft.tokenId} {...nft} />)
 * ```
 */
export function useRecentlyListedNFTs() {
    // Step 1: Fetch all events using React Query
    // This handles caching, refetching, and error states automatically
    const queryResult = useQuery({
        queryKey: ["recentlyListedNFTs"],
        queryFn: async () => {
            // Fetch all three event types in parallel for better performance
            const [listedData, boughtData, canceledData] = await Promise.all([
                fetchGraphQL<ItemListedResponse>(GET_ALL_ITEM_LISTED),
                fetchGraphQL<ItemBoughtResponse>(GET_ALL_ITEM_BOUGHT),
                fetchGraphQL<ItemCanceledResponse>(GET_ALL_ITEM_CANCELED),
            ])

            return {
                listed: listedData.allItemListeds?.nodes || [],
                bought: boughtData.allItemBoughts?.nodes || [],
                canceled: canceledData.allItemCanceleds?.nodes || [],
            }
        },
        // Refetch every 5 seconds to get new listings in real-time
        refetchInterval: 5000,
        // Keep previous data while refetching to avoid flickering
        placeholderData: (previousData) => previousData,
    })

    // Step 2: Use useMemo to efficiently filter and process the data
    // This only recalculates when the query data changes
    const activeNFTs = useMemo(() => {
        // Early return if data is not available
        if (!queryResult.data) {
            return []
        }

        const { listed, bought, canceled } = queryResult.data

        // Step 2a: Create a map of the latest listing for each NFT
        // This handles cases where the same NFT is listed multiple times
        const latestListings = new Map<NFTKey, ItemListed>()

        listed.forEach((item: ItemListed) => {
            // Skip invalid items
            if (!item.nftAddress || !item.tokenId || !item.network) {
                return
            }

            // Create unique key for this NFT
            const key: NFTKey = `${item.nftAddress.toLowerCase()}-${item.tokenId}-${item.network}`

            // Keep only the most recent listing for each NFT
            const existing = latestListings.get(key)
            if (!existing || BigInt(item.blockNumber) > BigInt(existing.blockNumber)) {
                latestListings.set(key, item)
            }
        })

        // Step 2b: Create sets of bought and canceled NFTs for O(1) lookup
        // We store the block number to check if the buy/cancel happened AFTER the listing
        const boughtMap = new Map<NFTKey, bigint>()
        const canceledMap = new Map<NFTKey, bigint>()

        bought.forEach((item: ItemBought) => {
            if (!item.nftAddress || !item.tokenId || !item.network) {
                return
            }
            const key: NFTKey = `${item.nftAddress.toLowerCase()}-${item.tokenId}-${item.network}`
            const blockNumber = BigInt(item.blockNumber)

            // Keep the earliest buy event (in case of multiple buys)
            const existing = boughtMap.get(key)
            if (!existing || blockNumber < existing) {
                boughtMap.set(key, blockNumber)
            }
        })

        canceled.forEach((item: ItemCanceled) => {
            if (!item.nftAddress || !item.tokenId || !item.network) {
                return
            }
            const key: NFTKey = `${item.nftAddress.toLowerCase()}-${item.tokenId}-${item.network}`
            const blockNumber = BigInt(item.blockNumber)

            // Keep the earliest cancel event (in case of multiple cancels)
            const existing = canceledMap.get(key)
            if (!existing || blockNumber < existing) {
                canceledMap.set(key, blockNumber)
            }
        })

        // Step 2c: Filter to only include active listings
        // An NFT is active if:
        // 1. It has been listed
        // 2. It hasn't been bought OR the buy happened before the listing
        // 3. It hasn't been canceled OR the cancel happened before the listing
        const activeListings: RecentlyListedNFT[] = []

        latestListings.forEach((listing) => {
            if (!listing.nftAddress || !listing.tokenId || !listing.network) {
                return
            }

            const key: NFTKey = `${listing.nftAddress.toLowerCase()}-${listing.tokenId}-${listing.network}`
            const listingBlock = BigInt(listing.blockNumber)

            // Check if this listing was bought after it was listed
            const buyBlock = boughtMap.get(key)
            const wasBoughtAfterListing = buyBlock !== undefined && buyBlock > listingBlock

            // Check if this listing was canceled after it was listed
            const cancelBlock = canceledMap.get(key)
            const wasCanceledAfterListing = cancelBlock !== undefined && cancelBlock > listingBlock

            // Only include if not bought and not canceled after listing
            if (!wasBoughtAfterListing && !wasCanceledAfterListing) {
                activeListings.push({
                    tokenId: listing.tokenId!,
                    contractAddress: listing.contractAddress,
                    nftAddress: listing.nftAddress!,
                    price: listing.price || "0",
                    seller: listing.seller || "",
                    blockNumber: listing.blockNumber,
                    txHash: listing.txHash,
                    blockTimestamp: listing.blockTimestamp,
                })
            }
        })

        // Step 2d: Sort by block number descending (most recent first)
        // Using BigInt for accurate comparison of large numbers
        activeListings.sort((a, b) => {
            const blockA = BigInt(a.blockNumber)
            const blockB = BigInt(b.blockNumber)
            return blockA > blockB ? -1 : blockA < blockB ? 1 : 0
        })

        return activeListings
    }, [queryResult.data]) // Only recalculate when query data changes

    // Step 3: Return the processed data along with query state
    return {
        ...queryResult,
        data: activeNFTs,
    }
}

