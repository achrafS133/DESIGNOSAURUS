import test from "node:test";
import assert from "node:assert/strict";
import { INDUSTRIES, MODES, defaultMode, loadTheme } from "../src/tokens/load.mjs";
for (const industry of INDUSTRIES) {
  test(industry + " has stable semantic paths and distinct light/dark palettes", async () => {
    const [light, dark] = await Promise.all(MODES.map(mode => loadTheme(industry, mode)));
    assert.deepEqual(Object.keys(light), Object.keys(dark));
    assert.equal(Object.keys(light).length, 10);
    for (const key of Object.keys(light)) {
      assert.equal(light[key].$type, dark[key].$type);
      if (light[key].$type !== "color") assert.deepEqual(light[key], dark[key]);
    }
    assert.ok(light["surface.page"].$value.components[0] > dark["surface.page"].$value.components[0]);
    assert.notDeepEqual(light["action.primary"], dark["action.primary"]);
    assert.deepEqual(await loadTheme(industry), await loadTheme(industry, defaultMode(industry)));
  });
}
test("rejects invalid domains and modes", async () => {
  await assert.rejects(loadTheme("../invalid"), /Unsupported industry/);
  await assert.rejects(loadTheme("fintech", "../invalid"), /Unsupported mode/);
});
