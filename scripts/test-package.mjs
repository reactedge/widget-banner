import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { checkNpmPackage } from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import { Widget, WidgetComponent } from "../dist/npm/index.js";
import { WidgetComponent as Preview } from "../dist/npm/ssr.js";

const id = checkNpmPackage({ css: true });
assert.equal(typeof Widget, "function");
assert.equal(typeof WidgetComponent, "function");

import { plain, florist } from "../tests/fixtures.ts";

for (const contract of [plain, florist]) {
  const render = Component => renderToStaticMarkup(createElement(Component, { contract }));
  const html = render(Preview);
  assert.equal(html, render(WidgetComponent));
  assert.ok(html.includes(`reactedge-${id}`));
  assert.match(html, /<img/);
  if (contract === florist) {
    assert.match(html, /Winter in/);
    assert.match(html, /banner\.offer\.css/);
  } else {
    assert.doesNotMatch(html, /stylesheet|florist-offer/);
  }
}
