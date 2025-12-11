import NFTBox from "./NFTBox"
import Link from "next/link"
import { useRecentlyListedNFTs } from "@/hooks/useRecentlyListedNFTs"

/**
 * RecentlyListedNFTs Component
 * 
 * Displays a grid of actively listed NFTs that haven't been bought or canceled.
 * 
 * This component:
 * - Uses the custom hook `useRecentlyListedNFTs` to fetch and filter data
 * - Handles loading, error, and empty states
 * - Renders NFT cards in a responsive grid layout
 * 
 * The data fetching and filtering logic is completely encapsulated in the custom hook,
 * keeping this component clean and focused on presentation.
 */
export default function RecentlyListedNFTs() {
    // Use the custom hook to get filtered and sorted NFT listings
    // All data fetching, filtering, and memoization happens inside the hook
    const { data: nfts, isLoading, error } = useRecentlyListedNFTs()

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Action button to list a new NFT */}
            <div className="mt-8 text-center">
                <Link
                    href="/list-nft"
                    className="inline-block py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                >
                    List Your NFT
                </Link>
            </div>

            <h2 className="text-2xl font-bold mb-6">Recently Listed NFTs</h2>

            {/* Loading state */}
            {isLoading && (
                <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p className="text-gray-600 mt-2">Loading active listings...</p>
                </div>
            )}

            {/* Error state */}
            {error && (
                <div className="text-center py-8">
                    <p className="text-red-600">
                        Error loading listings: {error instanceof Error ? error.message : "Unknown error"}
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                        Please make sure the indexer is running and the GraphQL endpoint is accessible.
                    </p>
                </div>
            )}

            {/* Empty state */}
            {!isLoading && !error && nfts && nfts.length === 0 && (
                <div className="text-center py-8">
                    <p className="text-gray-600">No active listings found. Be the first to list an NFT!</p>
                </div>
            )}

            {/* NFT grid - only renders when we have data */}
            {!isLoading && !error && nfts && nfts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                    {nfts.map((nft) => (
                        <NFTBox
                            key={`${nft.nftAddress}-${nft.tokenId}-${nft.txHash}`}
                            tokenId={nft.tokenId}
                            contractAddress={nft.nftAddress}
                            price={nft.price}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}