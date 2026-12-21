declare const process: { env: Record<string, string | undefined> };
function arrangementProbe() {
  process.env.GM_R3_ORDER = 'mutated';
  return process.env.GM_R3_ORDER;
}
arrangementProbe();
