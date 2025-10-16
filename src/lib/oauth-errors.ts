import { authError_Configuration, authError_AccessDenied, authError_Verification, authError_OAuthSignin, authError_OAuthCallback, authError_OAuthCreateAccount, authError_EmailCreateAccount, authError_Callback, authError_OAuthAccountNotLinked, authError_EmailSignin, authError_CredentialsSignin, authError_SessionRequired, authError_invalid_request, authError_invalid_client, authError_invalid_grant, authError_unauthorized_client, authError_unsupported_grant_type, authError_invalid_scope, authError_idpiframe_initialization_failed, authError_popup_closed_by_user, authError_access_denied, authError_temporarily_unavailable, authError_USER_ALREADY_EXISTS, authError_default, authError_too_many_attempts } from "./paraglide/messages";

const authErrorMessages = [
  // AuthJS-specific errors
  {
    code: 'Configuration',
    message: authError_Configuration
  },
  {
    code: 'AccessDenied',
    message: authError_AccessDenied
  },
  {
    code: 'Verification',
    message: authError_Verification
  },
  {
    code: 'OAuthSignin',
    message: authError_OAuthSignin
  },
  {
    code: 'OAuthCallback',
    message: authError_OAuthCallback
  },
  {
    code: 'OAuthCreateAccount',
    message: authError_OAuthCreateAccount
  },
  {
    code: 'EmailCreateAccount',
    message: authError_EmailCreateAccount
  },
  {
    code: 'Callback',
    message: authError_Callback
  },
  {
    code: 'OAuthAccountNotLinked',
    message: authError_OAuthAccountNotLinked
  },
  {
    code: 'EmailSignin',
    message: authError_EmailSignin
  },
  {
    code: 'CredentialsSignin',
    message: authError_CredentialsSignin
  },
  {
    code: 'SessionRequired',
    message: authError_SessionRequired
  },

  // Common OAuth 2.0 errors (might be encountered with any provider)
  {
    code: 'invalid_request',
    message: authError_invalid_request
  },
  {
    code: 'invalid_client',
    message: authError_invalid_client
  },
  {
    code: 'invalid_grant',
    message: authError_invalid_grant
  },
  {
    code: 'unauthorized_client',
    message: authError_unauthorized_client
  },
  {
    code: 'unsupported_grant_type',
    message: authError_unsupported_grant_type
  },
  {
    code: 'invalid_scope',
    message: authError_invalid_scope
  },

  // Provider-specific errors that might be commonly encountered
  {
    code: 'idpiframe_initialization_failed',
    message: authError_idpiframe_initialization_failed
  },
  {
    code: 'popup_closed_by_user',
    message: authError_popup_closed_by_user
  },
  {
    code: 'access_denied',
    message: authError_access_denied
  },
  {
    code: 'temporarily_unavailable',
    message: authError_temporarily_unavailable
  },

  // Prisma-specific errors
  {
    code: 'USER_ALREADY_EXISTS',
    message: authError_USER_ALREADY_EXISTS
  },
  {
    code: 'too_many_attempts',
    message: authError_too_many_attempts
  },

  // Catch-all for unexpected errors
  {
    code: 'default',
    message: authError_default
  }
];

// Function to get the error message
export function getAuthErrorMessage(code: string) {
  const error = authErrorMessages.find(e => e.code === code);
  return error ? error.message : authErrorMessages.find(e => e.code === 'default')!.message;
}
