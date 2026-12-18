import React from "react";
import { renderToString } from "react-dom/server";
import { WidgetComponent } from "../src/bootstrap/widget-ssr-component.tsx";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderHtml } from "../src/bootstrap/ssr/render.tsx";
import { parseConfig } from "../src/bootstrap/config/ConfigSchema.ts";

const contract = JSON.parse(readFileSync("public/default.json", "utf8"));
const { image, jsx } = contract.data.slides[0];

test("server preview renders only the current offer", () => {
    const html = renderHtml(contract);
    assert.equal(html, renderToString(<WidgetComponent contract={contract} />));
    assert.equal(html.match(/class="reactedge-banner"/g)?.length, 1);
    assert.match(html, /florist-offer/);
    assert.match(html, /Winter in/);
    assert.match(html, /£35/);
    assert.doesNotMatch(html, /Blush Bouquet/);
});

test("trusted JSX and plain slides coexist", () => {
    const settings = { ...contract.data.settings, mode: { desktop: "static", mobile: "static", tablet: "static" } };
    const slides = [{ image, jsx: <h2>Custom copy</h2> }, { image: { ...image, alt: "Plain slide" } }];
    const html = renderHtml({ data: { settings, slides } });
    assert.match(html, /<h2>Custom copy<\/h2>/);
    assert.doesNotMatch(html, /florist-offer|re-banner-florist/);
    assert.match(html, /alt="Plain slide"/);
});

test("rejects executable strings and unsafe offer links", () => {
    for (const value of ["<script/>", { ...jsx, action: { ...jsx.action, href: "javascript:alert(1)" } }]) {
        assert.throws(() => parseConfig({ data: { ...contract.data, slides: [{ image, jsx: value }] } }));
    }
});
