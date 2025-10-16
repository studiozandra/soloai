import LogRocket from 'logrocket';

LogRocket.init('nbf4ad/lupinlearn');

export function identifyUser(userId: string, user: {name: string, email: string, locale: string, timezone: string}) {
  LogRocket.identify(userId, user);
}
