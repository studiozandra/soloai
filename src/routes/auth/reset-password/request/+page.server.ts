import type { Actions } from './$types';
import lupin from '$lib/services/lupin';
import { fail } from '@sveltejs/kit';
import { v4 as uuidv4 } from 'uuid';
import mautic from '$lib/services/mautic';
import { MAUTIC_PASSWORD_RECOVERY } from '$env/static/private';

export const actions = {
	default: async ({ request }) => {
		try {
			const data = await request.formData();
			const email = data.get('email')?.toString().toLowerCase().trim();
	
			const lupinDB = new lupin();
			const mauticService = new mautic();
			const user = await lupinDB.client.user.findUnique({where : {email}});
			if (!user) {
				return fail(404, {message: 'User not found', status: 'user_not_found'});
			} else if (user.mauticId) {
				// Check if there are other active tokens
				const activeTokens = await lupinDB.client.passwordResetToken.findMany({
					where: {
						userId: user.id,
					},
				});
				if (activeTokens.length > 3) {
					// return an error due to too many attempts to reset the password
					return fail(400, {code: "too_many_attempts", message: 'Too many password reset attempts. Please try again in 24 hours.', status: 'too_many_attempts'});
				}
				const token = uuidv4();
				const expiration = new Date(Date.now() + 30 * 60 * 1000); // Token valid for 30 minutes
		
				await lupinDB.client.passwordResetToken.create({
					data: {
						token,
						userId: user.id,
						expiresAt: expiration,
					},
				});
		
				const resetLink = `https://www.lupinlearn.org/auth/reset-password/${token}`;
				const emailSent = await mauticService.sendEmail(MAUTIC_PASSWORD_RECOVERY, user.mauticId, {resetLink});
				if (!emailSent) {
					return fail(500, {message: 'Failed to send password reset email', status: 'email_failed'});
				}
				return {message: 'Password reset email sent', code: 'email_sent', status: 200};
			}
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		} catch (error: any) {
			return fail(error.status, {message: error.message, status: error.code});
		}
	},
} satisfies Actions;