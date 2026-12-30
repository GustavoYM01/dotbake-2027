import { report } from "./lib/client-events";

window.addEventListener("error", () => report("BROWSER_EXCEPTION"));
window.addEventListener("unhandledrejection", () => report("UNHANDLED_REJECTION"));
