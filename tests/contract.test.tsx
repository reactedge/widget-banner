import React from "react";
import { renderToString } from "react-dom/server";
import { WidgetComponent } from "../src/bootstrap/ssr/WidgetComponent.tsx";
import test from "node:test";
import assert from "node:assert/strict";
import { florist as contract } from "./fixtures.ts";
import { renderHtml } from "../src/bootstrap/ssr/render.tsx";
import { readPreviewConfig, readWidgetConfig } from "../src/bootstrap/config/Config.ts";
import { parseConfig } from "../src/bootstrap/config/ConfigSchema.ts";

const [firstSlide] = contract.data.slides;
assert.ok(firstSlide?.image);
const { image, jsx } = firstSlide;

test("preview and browser share frozen slide settings and normalise optional image fields", () => {
    const settings = contract.data.settings;
    const basic = { src: "/basic.webp", srcset: undefined, sizes: undefined, alt: undefined };
    const responsive = { src: "/large.webp", srcset: "/small.webp 480w, /large.webp 960w", sizes: "100vw", alt: "" };
    const input = { data: { settings, slides: [{ image: basic }, { image: responsive }] } };
    const preview = readPreviewConfig(input);
    const browser = readWidgetConfig(input);
    assert.ok(Object.isFrozen(preview) && Object.isFrozen(browser));
    assert.deepEqual(preview, {
        slides: [{ image: { src: basic.src } }, { image: responsive }],
        settings: { ...settings, visibleSlides: 1, zoomActive: false },
    });
    assert.deepEqual(browser, preview);
    assert.ok(Object.hasOwn(basic, "alt"));
});

test("both readers and server rendering reject invalid raw slide contracts", () => {
    const invalid = { data: { ...contract.data, slides: [] } };
    assert.throws(() => readPreviewConfig(invalid), /slides/);
    assert.throws(() => readWidgetConfig(invalid), /slides/);
    assert.throws(() => renderHtml(invalid), /slides/);
});

test("server preview renders only the current offer", () => {
    const html = renderHtml(contract);
    assert.equal(html, renderToString(React.createElement(WidgetComponent, { contract })));
    assert.equal(html.match(/class="reactedge-banner"/g)?.length, 1);
    assert.match(html, /florist-offer/);
    assert.match(html, /banner\.offer\.css/);
    assert.match(html, /Winter in/);
    assert.match(html, /£35/);
    assert.doesNotMatch(html, /Blush Bouquet/);
});

test("trusted JSX and plain slides coexist", () => {
    const settings = { ...contract.data.settings, mode: { desktop: "static", mobile: "static", tablet: "static" } };
    const slides = [{ image, jsx: <h2>Custom copy</h2> }, { image: { ...image, alt: "Plain slide" } }];
    const html = renderHtml({ data: { settings, slides } });
    assert.match(html, /<h2>Custom copy<\/h2>/);
    assert.doesNotMatch(html, /florist-offer|re-banner-florist|stylesheet/);
    assert.match(html, /alt="Plain slide"/);
});

test("rejects executable strings and unsafe offer links", () => {
    for (const value of ["<script/>", { ...jsx, action: { ...jsx.action, href: "javascript:alert(1)" } }]) {
        assert.throws(() => parseConfig({ data: { ...contract.data, slides: [{ image, jsx: value }] } }));
    }
});
