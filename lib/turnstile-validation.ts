export function isTurnstileResponseValid(result: unknown, hostname: string, action: string): boolean {
  if (!result || typeof result !== "object") return false;
  const response = result as Record<string, unknown>;
  return response.success === true && response.hostname === hostname && response.action === action;
}
