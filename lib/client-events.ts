export const events = [
  "LOGIN_INVALID", "SIGNUP_INVALID", "AUTH_CONNECTION", "PROFILE_INVALID",
  "PHOTO_INVALID", "PHOTO_CROP", "PHOTO_OPEN", "PROFILE_CONNECTION",
  "BROWSER_EXCEPTION", "UNHANDLED_REJECTION",
] as const;

export function report(code: typeof events[number]) {
  void fetch("/api/events", {
    method: "POST", body: code, keepalive: true,
    headers: { "X-DotBake-Event": "1" },
  }).catch(() => {});
}
