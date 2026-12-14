// Shared by the server guard and browser callback rejection. Never include values.
export const AUTH_TOKEN_FIELDS = [
  "access_token",
  "refresh_token",
  "token_type",
  "expires_in",
  "expires_at",
  "provider_token",
  "provider_refresh_token",
] as const;
export const AUTH_ERROR_FIELDS = [
  "error",
  "error_code",
  "error_description",
] as const;
export const AUTH_CALLBACK_FIELDS = [
  ...AUTH_TOKEN_FIELDS,
  ...AUTH_ERROR_FIELDS,
  "code",
  "recovery",
  "type",
  "sb_flow_id",
] as const;

export type AuthCallbackParams = {
  implicit: boolean;
  codes: string[];
  fragmentHasCode: boolean;
  hasError: boolean;
  hasRecovery: boolean;
};

/** Reads which Auth callback parameters a URL carries; never returns their values except codes. */
export function readAuthCallbackParams(url: URL): AuthCallbackParams {
  const fragment = new URLSearchParams(url.hash.slice(1));
  const carries = (key: string) =>
    fragment.has(key) || url.searchParams.has(key);

  return {
    implicit: AUTH_TOKEN_FIELDS.some(carries),
    codes: url.searchParams.getAll("code"),
    fragmentHasCode: fragment.has("code"),
    hasError: AUTH_ERROR_FIELDS.some(carries),
    hasRecovery: url.searchParams.has("recovery"),
  };
}

/** True when the URL is an Auth callback that must be handled before any session renewal. */
export function hasAuthCallbackParams(url: URL): boolean {
  const params = readAuthCallbackParams(url);

  return (
    params.implicit ||
    params.codes.length > 0 ||
    params.fragmentHasCode ||
    params.hasError ||
    params.hasRecovery
  );
}
