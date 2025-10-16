import type { Actions, PageServerLoad } from './$types';
import type { Transaction, User } from '@prisma/client';
import lupin from '$lib/services/lupin';
import bcrypt from "bcrypt"

export const load = (async ({ locals, depends }) => {
	depends("paraglide:lang");
	const session = locals.session;
	const user = locals.user;
	let transactionsList: Promise<Transaction[]> = Promise.resolve([]);
	let hasPassword = false;
	
	if (session && user) {
		const lupinDB = new lupin();
		transactionsList = lupinDB.client.transaction.findMany({ where: { userId: user.id } });
		
		// Check if user has a credential account (for password reset functionality)
		const credentialAccount = await lupinDB.client.account.findFirst({
			where: { 
				userId: user.id,
				providerId: 'credential'
			}
		});
		hasPassword = !!credentialAccount;
	}
	return { session, user, transactions: await transactionsList, hasPassword };
}) satisfies PageServerLoad;

export const actions = {
	save: async ({ request, locals }) => {
		const session = locals.session;
		const user = locals.user;
		if (!session || !user) {
			return { status: 401 };
		}
		const data = await request.formData();
		const email = data.get('email')?.toString();
		const name = data.get('name')?.toString();
		const lupinDB = new lupin();
		const updatedUser: Partial<User> = {email: '', name: ''};	
		if (email) {
			updatedUser.email = email;
		} else {
			delete updatedUser.email;
		}
		if (name) {
			updatedUser.name = name;
		} else {
			delete updatedUser.name;
		}
		return lupinDB.updateLupinUser(user.id, updatedUser);
	},
	updatepassword: async ({ request, locals }) => {
		const session = locals.session;
		const user = locals.user;
		if (!session || !user) {
			return { status: 401 };
		}
		const data = await request.formData();
		const currentPassword = data.get('currentPassword')?.toString()?.trim();
		const newPassword = data.get('newPassword')?.toString()?.trim();
		const confirmPassword = data.get('confirmPassword')?.toString()?.trim();
		const lupinDB = new lupin();
		// Fetch account from database to get password hash (Better Auth stores passwords in Account model)
		const account = await lupinDB.client.account.findFirst({ 
			where: { 
				userId: user.id,
				providerId: 'credential' // Password is only for credential provider
			} 
		});
		if (!account || !account.password) {
			return { status: 400 };
		}
		const correctCurrentPassword = await bcrypt.compare(currentPassword!, account.password)
		if (!currentPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword || !correctCurrentPassword) {
			return { status: 400 };
		}
		return lupinDB.updatePassword(user.id, newPassword);
	}
} satisfies Actions;