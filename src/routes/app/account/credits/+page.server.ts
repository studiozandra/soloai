// page.server.ts
import type { PageServerLoad } from './$types';
import lupin from '$lib/services/lupin';
import { calculateChargeInCredits } from '$lib/utils';

interface CreditLog {
    runId: string;
    costTotal: number;
    credits: number;
    createdAt: Date;
    url: string;
}

export const load = (async ({ locals, depends, url }) => {
    depends("paraglide:lang");
    const session = locals.session;
    const user = locals.user;
    const pageSize = 30;

    if (!session || !user) {
        return {
            session,
            creditLogs: [],
            pagination: {
                hasNextPage: false,
                hasPreviousPage: false,
                nextCursor: null,
                prevCursor: null
            }
        };
    }

    const lupinDB = new lupin();

    try {
        const cursor = url.searchParams.get('cursor');
        const direction = url.searchParams.get('direction') || 'next';

        let order: 'asc' | 'desc' = 'desc';
        if (direction === 'previous') {
            order = 'asc';
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const whereClause: any = { userId: user.id };

        if (cursor) {
            if (direction === 'next') {
                whereClause.createdAt = { lt: new Date(cursor) };
            } else {
                whereClause.createdAt = { gt: new Date(cursor) };
            }
        }

        let rawCalls = await lupinDB.client.aiCallLog.findMany({
            where: whereClause,
            orderBy: { createdAt: order },
            take: pageSize + 1,
        });

        // Adjust hasNextPage and hasPreviousPage
        let hasNextPage = false;
        let hasPreviousPage = false;

        if (rawCalls.length > pageSize) {
            hasNextPage = true;
            rawCalls = rawCalls.slice(0, pageSize);
        }

        if (cursor) {
            hasPreviousPage = true;
        } else {
            // When on the first page, hasPreviousPage should be false
            hasPreviousPage = false;
        }

        // If the direction is 'previous', the next page would be earlier records
        // So, we need to check if there are newer records to determine hasNextPage
        if (direction === 'previous') {
            const newerRecords = await lupinDB.client.aiCallLog.count({
                where: {
                    userId: user.id,
                    createdAt: { lt: rawCalls[rawCalls.length - 1]?.createdAt || new Date() }
                }
            });
            hasNextPage = newerRecords > 0;
        }

        if (direction === 'previous') {
            rawCalls.reverse();
        }

        // Process the calls into credit logs
        const creditLogsMap = new Map<string, CreditLog>();

        for (const cur of rawCalls) {
            if (creditLogsMap.has(cur.runId)) {
                const entry = creditLogsMap.get(cur.runId)!;
                entry.costTotal += cur.costTotal;
            } else {
                creditLogsMap.set(cur.runId, {
                    runId: cur.runId,
                    costTotal: cur.costTotal,
                    credits: 0,
                    createdAt: cur.createdAt,
                    url: cur.origin
                });
            }
        }

        const creditLogs = Array.from(creditLogsMap.values()).map((entry) => ({
            ...entry,
            credits: Math.round(calculateChargeInCredits(entry.costTotal)),
        }));

        // Set cursors appropriately
        let nextCursor: string | null = null;
        let prevCursor: string | null = null;

        if (rawCalls.length > 0) {
            nextCursor = rawCalls[rawCalls.length - 1]?.createdAt.toISOString();
            prevCursor = rawCalls[0]?.createdAt.toISOString();
        }

        // When on the first page, ensure prevCursor is null
        if (!cursor || direction === 'next' && !hasPreviousPage) {
            prevCursor = null;
        }

        // When there is no next page, ensure nextCursor is null
        if (!hasNextPage) {
            nextCursor = null;
        }

        return {
            session,
            creditLogs,
            pagination: {
                hasNextPage,
                hasPreviousPage,
                nextCursor,
                prevCursor,
            }
        };
    } catch (error) {
        console.error('Database query error:', error);
        return {
            session,
            creditLogs: [],
            pagination: {
                hasNextPage: false,
                hasPreviousPage: false,
                nextCursor: null,
                prevCursor: null
            }
        };
    }
}) satisfies PageServerLoad;
