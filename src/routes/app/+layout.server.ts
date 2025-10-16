import type { Transaction } from '@prisma/client';
import type { LayoutServerLoad } from './$types';
import lupin from '$lib/services/lupin';

export const load = (async ({locals}) => {
	const session = locals.session;
	const user = locals.user;
	let transactions: Promise<Transaction[]> = Promise.resolve([]);
	if (session && user) {
		const lupinDB = new lupin();
		transactions = lupinDB.getCredits(user.id);
	}
	return { session, user, transactions: await transactions };
}) satisfies LayoutServerLoad;