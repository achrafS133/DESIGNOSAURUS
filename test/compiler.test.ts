import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { toCssValue } from "../src/compiler/transforms.js";
import { toCssName, toTailwindName } from "../src/compiler/formats.js";
import { buildTheme } from "../src/compiler/build.js";
import { INDUSTRIES, MODES } from "../src/compiler/types.js";

test("serializes OKLCH, dimensions and font families", () => {
  assert.equal(toCssValue("color", {colorSpace:"oklch",components:[0.5,0.1,150]}), "oklch(0.5 0.1 150 / 1)");
  assert.equal(toCssValue("dimension", {value:16,unit:"px"}), "16px");
  assert.equal(toCssValue("fontFamily", ["Open Sans","sans-serif"]), '"Open Sans", sans-serif');
});
test("rejects invalid values", () => {
  assert.throws(() => toCssValue("color", {colorSpace:"oklch",components:[2,0,0]}), /Invalid OKLCH/);
  assert.throws(() => toCssValue("dimension", {value:16,unit:"bad"}), /Invalid dimension/);
  assert.throws(() => toCssValue("fontFamily", ["x; color:red"]), /Invalid font family/);
  assert.throws(() => toCssValue("unknown", null), /Unsupported token type/);
});
test("uses stable kebab-case and distinct namespaces", () => {
  assert.equal(toCssName(["text","onAccent"]), "--ds-text-on-accent");
  assert.equal(toTailwindName(["text","onAccent"],"color"), "--color-text-on-accent");
  assert.notEqual(toCssName(["radius","card"]), toTailwindName(["radius","card"],"dimension"));
  assert.notEqual(toCssName(["font","body"]), toTailwindName(["font","body"],"fontFamily"));
});
for (const industry of INDUSTRIES) for (const mode of MODES) {
  test(`builds ${industry}/${mode} with deterministic semantic CSS and Tailwind mappings`, async () => {
    const root = await mkdtemp(join(tmpdir(), "designosaurus-"));
    try {
      const { outputDirectory } = await buildTheme(industry, root, mode);
      assert.equal(outputDirectory, join(root, industry, mode));
      const css = await readFile(join(outputDirectory,"theme.css"),"utf8");
      const tailwind = await readFile(join(outputDirectory,"tailwind.css"),"utf8");
      assert.match(css, /--ds-surface-page: oklch\(/);
      assert.match(css, /--ds-text-primary: oklch\(/);
      assert.match(css, /--ds-radius-card: \d+px;/);
      assert.doesNotMatch(css, /--ds-primitive-/);
      assert.match(tailwind, /@theme inline/);
      assert.match(tailwind, /--color-surface-page: var\(--ds-surface-page\);/);
      assert.match(tailwind, /--radius-card: var\(--ds-radius-card\);/);
      assert.match(tailwind, /--font-body: var\(--ds-font-body\);/);
      for (const [, name, ref] of tailwind.matchAll(/(--[\w-]+): var\((--[\w-]+)\);/g)) {
        assert.notEqual(name, ref);
        assert.ok(css.includes(ref + ":"));
      }
      await buildTheme(industry, root, mode);
      assert.equal(await readFile(join(outputDirectory,"theme.css"),"utf8"), css);
      assert.equal(await readFile(join(outputDirectory,"tailwind.css"),"utf8"), tailwind);
    } finally { await rm(root,{recursive:true,force:true}); }
  });
}
