import { nameparse } from '$lib/helpers/nameparse';
import lupin from '$lib/services/lupin';
import type { PageServerLoad } from './$types';
import type { Actions } from './$types';

export const load = (({depends}) => {
    depends("paraglide:lang");
}) satisfies PageServerLoad;

export const actions = {
  default:  async ({request}) => {
    const data = await request.formData();
		const email = data.get('email') as string;
    const fullname = data.get('fullname') as string;

    if (!fullname || !email) {
      throw { success: false, error: {code: 422, message: 'Name and email are required', data: {}}};
    } else {
      const lupinDB = new lupin();
      const parsedName = nameparse(fullname);
      const newUser = await lupinDB.createUser({firstName: parsedName.firstName, lastName: parsedName.lastName, email: email});
      return { success: true, data: newUser };
    }
  },
} satisfies Actions;