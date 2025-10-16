import type { RequestHandler } from './$types';
import lupin from '$lib/services/lupin';

export const POST: RequestHandler = async ({ request, locals }) => {
  const session = locals.session;
  const user = locals.user;
  
  if (!session || !user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const { locale } = await request.json();
    
    if (!locale || typeof locale !== 'string') {
      return new Response(JSON.stringify({ error: 'Invalid locale' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Update user's locale in database
    const lupinClient = new lupin();
    const updatedUser = await lupinClient.client.user.update({
      where: { id: user.id },
      data: { locale },
      select: { id: true, locale: true }
    });

    // Update the user in locals so it's immediately reflected
    if (locals.user) {
      locals.user.locale = locale;
    }

    return new Response(JSON.stringify({ 
      success: true, 
      locale: updatedUser.locale 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error updating user locale:', error);
    return new Response(JSON.stringify({ error: 'Failed to update locale' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};