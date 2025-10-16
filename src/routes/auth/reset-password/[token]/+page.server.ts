import type { Actions, PageServerLoad } from './$types';
import lupin from '$lib/services/lupin';
import { fail } from '@sveltejs/kit';

export const load = (async ({ params }) => {
	const token = params.token;
	const lupinDB = new lupin();
  
  if (!token) return { validToken: false, token: '' };

	const record = await lupinDB.client.passwordResetToken.findUnique({
    where: { token },
    include: { user: true },
  });

  const validToken = record && record.expiresAt > new Date();
  return { validToken, token };
}) satisfies PageServerLoad;

export const actions = {
  default:  async ({ request }) => {
    const data = await request.formData();
		const password = data.get('password') as string;
    const token = data.get('token') as string;

    if (!password || !token) {
      return fail(400, {message: 'Invalid request', status: 'invalid_request'});
    }

    const lupinDB = new lupin();
    return lupinDB.updatePasswordFromToken(token, password);
  },
} satisfies Actions;