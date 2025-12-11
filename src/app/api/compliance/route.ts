import { NextRequest, NextResponse } from "next/server"
import { v4 as uuidv4 } from "uuid"

/**
 * Request body interface for compliance check
 */
interface ComplianceCheckRequest {
    address: string
    chain: string
}

/**
 * Circle API response interface
 */
interface CircleComplianceResponse {
    data?: {
        address: string
        chain: string
        riskLevel: string
        // Add other fields as needed based on Circle API response
    }
    code?: number
    message?: string
}

/**
 * POST /api/compliance
 * 
 * Checks if an address is compliant using Circle's compliance API
 * 
 * Request body:
 * {
 *   "address": "0x...",
 *   "chain": "ETH-SEPOLIA" | "MATIC-AMOY" | etc.
 * }
 * 
 * Response:
 * {
 *   "data": { ... },
 *   "riskLevel": "LOW" | "MEDIUM" | "HIGH"
 * }
 */
export async function POST(request: NextRequest) {
    try {
        // Parse request body
        const body: ComplianceCheckRequest = await request.json()
        const { address, chain } = body

        // Validate required fields
        if (!address || !chain) {
            return NextResponse.json(
                { error: "Missing required fields: address and chain are required" },
                { status: 400 }
            )
        }

        // Validate address format (basic Ethereum address validation)
        if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
            return NextResponse.json(
                { error: "Invalid address format. Must be a valid Ethereum address (0x followed by 40 hex characters)" },
                { status: 400 }
            )
        }

        // Get API key from environment variables
        const apiKey = process.env.CIRCLE_API_KEY

        if (!apiKey) {
            console.error("CIRCLE_API_KEY is not set in environment variables")
            return NextResponse.json(
                { error: "Compliance service is not configured. Please set CIRCLE_API_KEY in environment variables." },
                { status: 500 }
            )
        }

        const complianceEnabled = process.env.ENABLE_COMPLIANCE_CHECK === "true"
        if (!complianceEnabled) {
            console.log("Compliance check is not enabled. Skipping compliance check.");
            return NextResponse.json({
                success: true,
                isApproved: true,
                data: {
                    result: "approved",
                    message: "Compliance check is not enabled. Skipping compliance check.",
                }

            })
        }

        // Generate unique UUID v4 for idempotency key
        // This ensures each request has a unique identifier
        const idempotencyKey = uuidv4()

        // Prepare request to Circle API
        const circleApiUrl = "https://api.circle.com/v1/w3s/compliance/screening/addresses"

        const circleResponse = await fetch(circleApiUrl, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                idempotencyKey,
                address,
                chain,
            }),
        })

        // Parse Circle API response
        const circleData: CircleComplianceResponse = await circleResponse.json()

        // Handle Circle API errors
        if (!circleResponse.ok) {
            console.error("Circle API error:", circleData)
            return NextResponse.json(
                {
                    error: circleData.message || "Compliance check failed",
                    code: circleData.code,
                    details: circleData,
                },
                { status: circleResponse.status }
            )
        }

        // Return successful response
        return NextResponse.json({
            success: true,
            data: circleData.data,
            idempotencyKey, // Return the idempotency key for reference
        })

    } catch (error) {
        // Handle unexpected errors
        console.error("Compliance check error:", error)

        if (error instanceof SyntaxError) {
            return NextResponse.json(
                { error: "Invalid JSON in request body" },
                { status: 400 }
            )
        }

        return NextResponse.json(
            {
                error: "Internal server error",
                message: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        )
    }
}

/**
 * GET /api/compliance
 * 
 * Returns API information and supported chains
 */
export async function GET() {
    return NextResponse.json({
        message: "Compliance Check API",
        endpoint: "/api/compliance",
        method: "POST",
        requiredFields: ["address", "chain"],
        supportedChains: [
            "ETH-SEPOLIA",
            "MATIC-AMOY",
            "ETH",
            "MATIC",
            // Add other supported chains as needed
        ],
        example: {
            address: "0x1bf9ad0cc2ad298c69a2995aa806ee832788218c",
            chain: "ETH-SEPOLIA",
        },
    })
}

