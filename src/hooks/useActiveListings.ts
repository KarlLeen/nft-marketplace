import { useQuery } from "@tanstack/react-query"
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

export interface ActiveListing {
    tokenId: string
    contractAddress: string
    nftAddress: string
    price: string
    seller: string
    blockNumber: string
    txHash: string
}

/**
 * Custom hook to fetch actively listed NFTs
 * An NFT is considered active if it has been listed but not bought or canceled
 */
export function useActiveListings() {
    return useQuery({
        queryKey: ["activeListings"],
        queryFn: async () => {
            // Fetch all three event types in parallel
            const [listedData, boughtData, canceledData] = await Promise.all([
                fetchGraphQL<ItemListedResponse>(GET_ALL_ITEM_LISTED),
                fetchGraphQL<ItemBoughtResponse>(GET_ALL_ITEM_BOUGHT),
                fetchGraphQL<ItemCanceledResponse>(GET_ALL_ITEM_CANCELED),
            ])

            const listed = listedData.allItemListeds?.nodes || []
            const bought = boughtData.allItemBoughts?.nodes || []
            const canceled = canceledData.allItemCanceleds?.nodes || []

            // Group events by NFT key (nftAddress-tokenId-network)
            // Key format: `${nftAddress}-${tokenId}-${network}`
            type NFTKey = string

            // Find the latest listing for each NFT
            const latestListings = new Map<NFTKey, ItemListed>()
            listed.forEach((item: ItemListed) => {
                if (!item.nftAddress || !item.tokenId || !item.network) {
                    return
                }
                const key: NFTKey = `${item.nftAddress.toLowerCase()}-${item.tokenId}-${item.network}`
                const existing = latestListings.get(key)
                if (!existing || BigInt(item.blockNumber) > BigInt(existing.blockNumber)) {
                    latestListings.set(key, item)
                }
            })

            // Check if each latest listing has been bought or canceled after it was listed
            const activeListings: ActiveListing[] = []
            latestListings.forEach((listing) => {
                if (!listing.nftAddress || !listing.tokenId || !listing.network) {
                    return
                }
                const key: NFTKey = `${listing.nftAddress.toLowerCase()}-${listing.tokenId}-${listing.network}`
                const listingBlock = BigInt(listing.blockNumber)

                // Check if this listing was bought after it was listed
                const wasBought = bought.some((item: ItemBought) => {
                    if (
                        item.nftAddress?.toLowerCase() === listing.nftAddress?.toLowerCase() &&
                        item.tokenId === listing.tokenId &&
                        item.network === listing.network
                    ) {
                        return BigInt(item.blockNumber) > listingBlock
                    }
                    return false
                })

                // Check if this listing was canceled after it was listed
                const wasCanceled = canceled.some((item: ItemCanceled) => {
                    if (
                        item.nftAddress?.toLowerCase() === listing.nftAddress?.toLowerCase() &&
                        item.tokenId === listing.tokenId &&
                        item.network === listing.network
                    ) {
                        return BigInt(item.blockNumber) > listingBlock
                    }
                    return false
                })

                // Only include if not bought and not canceled
                if (!wasBought && !wasCanceled) {
                    activeListings.push({
                        tokenId: listing.tokenId!,
                        contractAddress: listing.contractAddress,
                        nftAddress: listing.nftAddress!,
                        price: listing.price || "0",
                        seller: listing.seller || "",
                        blockNumber: listing.blockNumber,
                        txHash: listing.txHash,
                    })
                }
            })

            // Sort by block number descending (most recent first)
            activeListings.sort((a, b) => {
                const blockA = BigInt(a.blockNumber)
                const blockB = BigInt(b.blockNumber)
                return blockA > blockB ? -1 : blockA < blockB ? 1 : 0
            })

            return activeListings
        },
        refetchInterval: 5000, // Refetch every 5 seconds to get new listings
    })
}

