// Mobile app deep links (Expo Go: exp:// / exps://, standalone build:
// ec402mobile://). Anything else is rejected so these redirects can't be
// abused as an open redirect that leaks tokens to an arbitrary website.
const APP_RETURN_URL_PATTERN = /^(exp|exps|ec402mobile):\/\//;

// Returns the value only if it is an app deep link, otherwise undefined.
export function getAppReturnUrl(value: unknown): string | undefined {
  return typeof value === 'string' && APP_RETURN_URL_PATTERN.test(value)
    ? value
    : undefined;
}

// Appends query params to a deep link that may or may not already have a
// query string (URL() can't be trusted with custom schemes like exp://).
export function appendQueryParams(
  url: string,
  params: Record<string, string>,
): string {
  const query = new URLSearchParams(params).toString();
  return `${url}${url.includes('?') ? '&' : '?'}${query}`;
}
