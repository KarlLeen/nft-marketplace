// GraphQL query and types for rindexer

export interface ItemListed {
    rindexerId: number
    contractAddress: string
    seller: string | null
    nftAddress: string | null
    tokenId: string | null
    price: string | null
    txHash: string
    blockNumber: string
    blockTimestamp: string | null
    blockHash: string
    network: string
    txIndex: string
    logIndex: string
}

export interface ItemBought {
    rindexerId: number
    contractAddress: string
    buyer: string | null
    nftAddress: string | null
    tokenId: string | null
    price: string | null
    txHash: string
    blockNumber: string
    blockTimestamp: string | null
    blockHash: string
    network: string
    txIndex: string
    logIndex: string
}

export interface ItemCanceled {
    rindexerId: number
    contractAddress: string
    seller: string | null
    nftAddress: string | null
    tokenId: string | null
    txHash: string
    blockNumber: string
    blockTimestamp: string | null
    blockHash: string
    network: string
    txIndex: string
    logIndex: string
}

export interface ItemListedResponse {
    allItemListeds?: {
        nodes: ItemListed[]
    }
}

export interface ItemBoughtResponse {
    allItemBoughts?: {
        nodes: ItemBought[]
    }
}

export interface ItemCanceledResponse {
    allItemCanceleds?: {
        nodes: ItemCanceled[]
    }
}

// GraphQL query to fetch all ItemListed events
export const GET_ALL_ITEM_LISTED = `
    query GetAllItemListed {
        allItemListeds(
            orderBy: [BLOCK_NUMBER_DESC]
        ) {
            nodes {
                rindexerId
                contractAddress
                seller
                nftAddress
                tokenId
                price
                txHash
                blockNumber
                blockTimestamp
                blockHash
                network
                txIndex
                logIndex
            }
        }
    }
`

// GraphQL query to fetch all ItemBought events
export const GET_ALL_ITEM_BOUGHT = `
    query GetAllItemBought {
        allItemBoughts(
            orderBy: [BLOCK_NUMBER_DESC]
        ) {
            nodes {
                rindexerId
                contractAddress
                buyer
                nftAddress
                tokenId
                price
                txHash
                blockNumber
                blockTimestamp
                blockHash
                network
                txIndex
                logIndex
            }
        }
    }
`

// GraphQL query to fetch all ItemCanceled events
export const GET_ALL_ITEM_CANCELED = `
    query GetAllItemCanceled {
        allItemCanceleds(
            orderBy: [BLOCK_NUMBER_DESC]
        ) {
            nodes {
                rindexerId
                contractAddress
                seller
                nftAddress
                tokenId
                txHash
                blockNumber
                blockTimestamp
                blockHash
                network
                txIndex
                logIndex
            }
        }
    }
`

// Function to execute GraphQL query
export async function fetchGraphQL<T>(query: string): Promise<T> {
    const response = await fetch("/api/graphql", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
    })

    if (!response.ok) {
        throw new Error(`GraphQL request failed: ${response.statusText}`)
    }

    const result = await response.json()

    if (result.errors) {
        throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`)
    }

    return result.data
}

