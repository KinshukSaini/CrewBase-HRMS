// Server-only helper. Demo mode lets anyone open the app on fake, browser-only data (see app/demo/route.ts).
//
// RULE: the demo cookie must never authorise anything that reads or writes real server data. It is not a
// secret anyone has to forge: GET /demo hands one to every visitor. When real company data goes live,
// set DEMO_MODE=off in the host's environment to close the demo entry points in one step.
export function isDemoEnabled(): boolean {
  return process.env.DEMO_MODE?.trim().toLowerCase() !== "off";
}
