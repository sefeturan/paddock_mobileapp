export type JolpicaErrorKind = 'network' | 'timeout' | 'rate_limit' | 'http' | 'parse';

/**
 * Typed error for every failure in the data layer.
 * Screens use `kind` to choose a translated message instead of showing raw errors.
 * (A plain object with a discriminant is used instead of `instanceof`, which is
 * unreliable for subclasses of Error after transpilation.)
 */
export interface JolpicaError extends Error {
  name: 'JolpicaError';
  kind: JolpicaErrorKind;
  status?: number;
  resource: string;
}

export function createJolpicaError(
  kind: JolpicaErrorKind,
  resource: string,
  message: string,
  status?: number,
): JolpicaError {
  const error = new Error(message) as JolpicaError;
  error.name = 'JolpicaError';
  error.kind = kind;
  error.resource = resource;
  if (status !== undefined) error.status = status;
  return error;
}

export function isJolpicaError(value: unknown): value is JolpicaError {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { name?: unknown }).name === 'JolpicaError' &&
    typeof (value as { kind?: unknown }).kind === 'string'
  );
}

/** Errors worth retrying: lost connections, timeouts, rate limiting and server errors. */
export function isRetryable(error: JolpicaError): boolean {
  if (error.kind === 'network' || error.kind === 'timeout' || error.kind === 'rate_limit') return true;
  return error.kind === 'http' && error.status !== undefined && error.status >= 500;
}
