import { test, expect, type Locator, type Page } from "@playwright/test";
import { WIDGET_ID } from "../src/bootstrap/config/Config.ts";
import offers from "../public/default.json" with { type: "json" };
import { gallery, mixed, plain } from "./fixtures.ts";

async function openBanner(page: Page, contract: unknown) {
    await page.route("**/default.json", route => route.fulfill({ json: contract }));
    await page.goto("/?reactedge_debug=eager");
    const widget = page.locator(`${WIDGET_ID}-widget`).first();
    await expect(widget).toBeVisible();
    return widget;
}

async function expectImage(root: Locator, image: { alt: string; src: string }) {
    const photo = root.getByAltText(image.alt, { exact: true });
    await expect(photo).toBeVisible();
    await expect(photo).toHaveAttribute("src", image.src);
    await expect.poll(() => photo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
}

async function expectOffer(slide: Locator, index: number) {
    const { image, jsx: offer } = offers.data.slides[index]!;
    await expectImage(slide, image);
    await expect(slide.getByText(offer.label, { exact: true })).toBeVisible();
    await expect(slide.getByRole("heading")).toHaveText(`${offer.heading} ${offer.emphasis}`);
    await expect(slide.getByText(offer.description, { exact: true })).toBeVisible();
    await expect(slide.getByText(offer.price, { exact: true })).toBeVisible();
    const action = slide.getByRole("link");
    await expect(action).toHaveText(offer.action.label);
    await expect(action).toHaveAttribute("href", offer.action.href);
}

async function expectActiveOffer(widget: Locator, index: number) {
    const active = widget.locator('[data-banner-active="true"]');
    await expect(active).toHaveCount(1);
    await expectOffer(active, index);
    await expect(active.getByRole("progressbar")).toHaveAttribute("value", String(index + 1));
}

test("In static mode, display all images and their associated offer details as defined in the contract.", async ({ page }) => {
    const mode = { desktop: "static", tablet: "static", mobile: "static" };
    const settings = { ...offers.data.settings, mode };
    const widget = await openBanner(page, { data: { ...offers.data, settings } });
    const slides = widget.locator("[data-banner-slide]");
    await expect(slides).toHaveCount(offers.data.slides.length);
    await expect(widget.getByRole("button")).toHaveCount(0);
    for (const index of offers.data.slides.keys()) {
        await expectOffer(slides.nth(index), index);
    }
});

test.describe("Offer slider", () => {
    let widget: Locator;

    test.beforeEach(async ({ page }) => {
        widget = await openBanner(page, offers);
    });

    test("In slider mode, display the first slide defined in the contract on initial load.", async ({ page }) => {
        await expectActiveOffer(widget, 0);
        await page.reload();
        await expect(widget.locator("[data-banner-slide]")).toHaveCount(1);
        await expectActiveOffer(widget, 0);

        await test.step("A single image needs no navigation", async () => {
            const first = plain.data.slides[0]!.image;
            const image = { ...first, srcset: `${first.src} 1600w`, sizes: "100vw" };
            const single = await openBanner(page, { data: { ...plain.data, slides: [{ image }] } });
            await expectImage(single, image);
            const photo = single.getByAltText(image.alt);
            await expect(photo).toHaveAttribute("srcset", image.srcset);
            await expect(photo).toHaveAttribute("sizes", image.sizes);
            await expect(single.getByRole("button")).toHaveCount(0);
            await expect(single.locator(".re-banner-navigation")).toHaveCount(0);
        });
    });

    test("Allow visitors to navigate to the next slide and display its corresponding contract details.", async () => {
        for (let step = 1; step <= offers.data.slides.length; step++) {
            await widget.locator("[data-banner-next]").click();
            await expectActiveOffer(widget, step % offers.data.slides.length);
        }
    });

    test("Allow visitors to navigate to the previous slide and display its corresponding contract details.", async () => {
        for (let index = offers.data.slides.length - 1; index >= 0; index--) {
            await widget.locator("[data-banner-prev]").click();
            await expectActiveOffer(widget, index);
        }
    });

    test("Allow visitors to navigate between slides using the keyboard.", async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 740 });
        const next = widget.locator("[data-banner-next]");
        await next.press("ArrowRight");
        await expectActiveOffer(widget, 1);
        await expect(next).toBeFocused();
        await next.press("ArrowLeft");
        await expectActiveOffer(widget, 0);
        await expect(next).toBeFocused();
    });

    test("Allow visitors to follow the action associated with an offer.", async ({ page }) => {
        await widget.locator("[data-banner-next]").click();
        const { action } = offers.data.slides[1]!.jsx;
        const destination = new URL(action.href, page.url()).href;
        await page.route(destination, route => route.fulfill({ body: "Offer destination" }));
        const link = widget.getByRole("link");
        await expect(link).toHaveText(action.label);
        await link.click();
        await expect(page).toHaveURL(destination);
    });
});

test("Allow visitors to select a slide directly when navigation dots are available.", async ({ page }) => {
    const widget = await openBanner(page, plain);
    const dots = widget.locator(".re-banner-navigation span");
    await expect(dots).toHaveCount(plain.data.slides.length);
    await dots.last().click();
    await expectImage(widget, plain.data.slides.at(-1)!.image);
    await dots.first().click();
    await expectImage(widget, plain.data.slides[0]!.image);
});

test("Adapt the display mode to the available width according to the contract.", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const widget = await openBanner(page, gallery);
    for (const { image } of gallery.data.slides) await expectImage(widget, image);
    for (const width of [800, 430, 375, 320]) {
        await page.setViewportSize({ width, height: 740 });
        await expect(widget.locator("img")).toHaveCount(1);
        await expect(widget.locator("[data-banner-next]")).toBeVisible();
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(widget.locator("img")).toHaveCount(gallery.data.slides.length);
    await expect(widget.getByRole("button")).toHaveCount(0);

    await test.step("Images and offers remain accessible on narrow screens", async () => {
        const slider = await openBanner(page, mixed);
        for (const width of [320, 375, 430]) {
            await page.setViewportSize({ width, height: 740 });
            await slider.locator("[data-banner-next]").click();
            await expect(slider.getByRole("heading")).toBeVisible();
            await expect(slider.getByRole("link")).toBeVisible();
            await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
            await slider.locator("[data-banner-prev]").click();
            await expectImage(slider, plain.data.slides[0]!.image);
            await expect(slider.getByRole("heading")).toBeHidden();
        }
    });
});

test("Display and navigate groups of slides according to the contract and available width.", async ({ page }) => {
    const settings = { ...plain.data.settings, visibleSlides: 2 };
    const slides = plain.data.slides;
    await page.setViewportSize({ width: 1280, height: 800 });
    const widget = await openBanner(page, { data: { slides, settings } });
    const next = widget.locator("[data-banner-next]");
    const previous = widget.locator("[data-banner-prev]");
    async function expectGroup(...indices: number[]) {
        await expect(widget.locator("img")).toHaveCount(indices.length);
        for (const index of indices) await expectImage(widget, slides[index]!.image);
    }
    await expectGroup(0, 1);
    await next.click();
    await expectGroup(2);
    await next.click();
    await expectGroup(0, 1);
    await page.setViewportSize({ width: 375, height: 740 });
    await expectGroup(0);
    await next.click();
    await expectGroup(1);
    await previous.click();
    await expectGroup(0);
    await page.setViewportSize({ width: 1280, height: 800 });
    await expectGroup(0, 1);
});
