// Códigos externos só entram na auditoria após validação.
type ProviderCode = string & { readonly __providerCode: unique symbol };

export type AuthErrorCode = "INVALID_INPUT" | "AUTH_ERROR" | "LOGOUT_FAILED" | "NO_SESSION" | ProviderCode;

export function isProviderCode(value: unknown): value is ProviderCode {
  return typeof value === "string" && /^[A-Z_]{1,80}$/.test(value);
}
