type Route = {
  path: RegExp;
  allowedRoles: string[];
};

const protectedRoutes: Route[] = [
  // { path: /.*\/api\/.*$/, allowedRoles: ['authenticated'] },
  { path: /.*\/app\/.*$/, allowedRoles: ['authenticated'] },
  { path: /.*\/admin\/.*$/, allowedRoles: ['admin'] }
];

export function isRouteAuthorized(currentRoute: string, userRole: string[]): boolean {
  for (const route of protectedRoutes) {
    if (route.path.test(currentRoute)) {
      return userRole.some(role => route.allowedRoles.includes(role));
    }
  }
  return true;
}