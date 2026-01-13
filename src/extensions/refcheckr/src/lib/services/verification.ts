// Verification Service for RefCheckr

// In development, we use port 3000 for the backend service.
export const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface VerificationResult {
    status: 'verified' | 'disputed' | 'unverified';
    confidence: number;
    context: string;
    sources?: string[];
}

/**
 * Sends a claim text to the backend for verification.
 * @param text The text of the claim to verify.
 * @returns A promise that resolves to the verification result.
 */
export async function verifyClaim(text: string): Promise<VerificationResult> {
    console.log('[RefCheckr] Verifying claim:', text);
    console.log(`[Service] Fetching from: ${BACKEND_URL}/verify-claim`);
    console.log('[Service] Payload:', text);

    try {
        const response = await fetch(`${BACKEND_URL}/verify-claim`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text }),
        });

        if (!response.ok) {
            let errorDetail = "";
            try {
                const errorData = await response.json();
                errorDetail = errorData.details || errorData.error || "";
            } catch (e) { }
            throw new Error(errorDetail || `Backend responded with status: ${response.status}`);
        }

        const data = await response.json();
        console.log('[RefCheckr] Backend response data:', data);

        // Normalize response
        const normalized: VerificationResult = {
            status: data.status || (data.verdict === 'false' ? 'disputed' : data.verdict === 'true' ? 'verified' : 'unverified'),
            confidence: data.confidence || 0,
            context: data.context || data.explanation || 'No details provided.',
            sources: data.sources || [],
        };

        console.log('[RefCheckr] Normalized result:', normalized);
        return normalized;
    } catch (error: any) {
        console.error('[RefCheckr] Verification failed:', error);

        // Fallback/Error state
        return {
            status: 'unverified',
            confidence: 0,
            context: error.message || 'Connection error. Please ensure the backend is running.',
        };
    }
}

export interface EntitlementResult {
    authorized: boolean;
    redirectUrl?: string;
}

/**
 * Checks if the user has entitlement to use the extension.
 * @param userId - Unique identifier for the user.
 * @returns A promise that resolves to the entitlement result.
 */
export async function checkEntitlement(userId: string): Promise<EntitlementResult> {
    console.log('[RefCheckr] Checking entitlement for:', userId);
    try {
        const response = await fetch(`${BACKEND_URL}/check-entitlement`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userId }),
        });

        if (!response.ok) {
            throw new Error(`Backend responded with status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('[RefCheckr] Entitlement check failed:', error);
        return { authorized: false };
    }
}
/**
 * Syncs the user's identity with the backend and Strapi.
 * @param email - User email to sync.
 * @returns A promise that resolves to the sync status.
 */
export async function identifyUser(email: string): Promise<{ success: boolean }> {
    console.log('[RefCheckr] Syncing identity for:', email);
    try {
        const response = await fetch(`${BACKEND_URL}/identify`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
        });

        if (!response.ok) {
            throw new Error(`Backend responded with status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('[RefCheckr] Identity sync failed:', error);
        return { success: false };
    }
}
