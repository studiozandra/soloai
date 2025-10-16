import type { RequestHandler } from './$types';
import lupin from '$lib/services/lupin';

export const GET: RequestHandler = async ({ locals }) => {
  const session = locals.session;
  const user = locals.user;
  
  if (!session || !user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Get full user data from database
  const lupinClient = new lupin();
  const fullUser = await lupinClient.client.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      email: true,
      name: true,
      locale: true,
      timezone: true,
      firstName: true,
      lastName: true
    }
  });

  if (!fullUser) {
    return new Response(JSON.stringify({ error: 'User not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return new Response(JSON.stringify(fullUser), {
    headers: { 'Content-Type': 'application/json' }
  });
};