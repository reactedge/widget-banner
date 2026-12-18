import { test, expect, type Locator, type Page } from "@playwright/test";
import { WIDGET_ID } from "../src/bootstrap/config/Config.ts";
import { florist, gallery, mixed, plain } from "./fixtures.ts";

async function openBanner(page: Page, contract: unknown) {
    await page.route("**/default.json", route => route.fulfill({ json: contract }));
    await page.goto("/?reactedge_debug=eager");
    const widget = page.locator(`${WIDGET_ID}-widget`);
    await expect(widget).toBeVisible();
    return widget;
}

test.describe("Image-only banner", () => {
    let widget: Locator;

    test.beforeEach(async ({ page }) => {
        widget = await openBanner(page, plain);
    });

    test('Banner widget finds its slides', async () => {
        await expectSlidesToBeVisible(widget);
    });

    test.describe('mobile behaviour', () => {

        test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });

        test('Banner next button activates next image on mobile', async () => {
            const activeBefore = widget.locator('[data-banner-active="true"]');
            await expect(activeBefore).toHaveCount(1);

            const imgBefore = activeBefore.locator('img');
            const srcBefore = await imgBefore.getAttribute('src');

            const nextButton = widget.locator('[data-banner-next]');
            await expect(nextButton).toBeVisible();
            await nextButton.click();

            const activeAfter = widget.locator('[data-banner-active="true"]');
            await expect(activeAfter).toHaveCount(1);

            const imgAfter = activeAfter.locator('img');
            const srcAfter = await imgAfter.getAttribute('src');

            expect(srcAfter).not.toBe(srcBefore);
        });



        test('Banner previous button activates the previous slide on mobile', async () => {
            const nextButton = widget.locator('[data-banner-next]');
            const prevButton = widget.locator('[data-banner-prev]');

            await expect(nextButton).toBeVisible();
            await expect(prevButton).toBeVisible();

            // Capture initial active slide
            const initialActive = widget.locator('[data-banner-active="true"]');
            await expect(initialActive).toHaveCount(1);
            const initialImg = initialActive.locator('img');
            const initialSrc = await initialImg.getAttribute('src');

            // Go forward once
            await nextButton.click();

            const afterNext = widget.locator('[data-banner-active="true"]');
            await expect(afterNext).toHaveCount(1);
            const nextImg = afterNext.locator('img');
            const nextSrc = await nextImg.getAttribute('src');

            expect(nextSrc).not.toEqual(initialSrc);

            // Go back
            await prevButton.click();

            const afterPrev = widget.locator('[data-banner-active="true"]');
            await expect(afterPrev).toHaveCount(1);
            const prevImg = afterPrev.locator('img');
            const prevSrc = await prevImg.getAttribute('src');

            // We must be back on the original slide
            expect(initialSrc).toEqual(prevSrc);
        });


        test('Banner never has more than one active slide', async () => {


            const next = widget.locator('[data-banner-next]');
            const prev = widget.locator('[data-banner-prev]');

            for (let i = 0; i < 5; i++) {
                await next.click();
                await expect(widget.locator('[data-banner-active="true"]')).toHaveCount(1);

                await prev.click();
                await expect(widget.locator('[data-banner-active="true"]')).toHaveCount(1);
            }
        });

        test('Banner does not duplicate slides on reload', async ({page}) => {
            await expectSlidesToBeVisible(widget);

            await page.reload();

            await expectSlidesToBeVisible(widget);
            await expect(widget.locator('[data-banner-active="true"]')).toHaveCount(1);
        });

    });
});

test.describe("Florist offers", () => {
    let widget: Locator;

    test.beforeEach(async ({ page }) => {
        widget = await openBanner(page, florist);
    });

    test.describe("mobile behaviour", () => {
        test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });

        test('Banner supports keyboard navigation on mobile', async () => {
            const next = widget.locator('[data-banner-next]');
            await next.press("ArrowRight");
            await expect(widget.getByRole("heading")).toHaveText("Blush Bouquet");
            await expect(next).toBeFocused();
            await next.press("ArrowLeft");
            await expect(widget.getByRole("heading")).toHaveText("Winter in Bloom");
        });

        test("stacks each photo above its copy without horizontal scrolling", async ({ page }) => {
            for (const width of [320, 375, 430]) {
                await page.setViewportSize({ width, height: 740 });
                await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
                const image = await widget.locator("img").boundingBox();
                const heading = await widget.getByRole("heading").boundingBox();
                expect(image!.height).toBeGreaterThan(0);
                expect(image!.y + image!.height).toBeLessThan(heading!.y);
                await widget.locator("[data-banner-next]").tap();
            }
        });
    });

    test("updates the offer, price and enquiry together and wraps around", async () => {
        await expect(widget.getByRole("heading")).toHaveText("Winter in Bloom");
        await expect(widget.locator("img")).toHaveJSProperty("naturalWidth", 1600);
        await widget.getByRole("button", { name: "Previous offer" }).click();
        await expect(widget.getByRole("heading")).toHaveText("Golden Hour");
        await expect(widget.locator("figcaption")).toContainText("£40");
        await expect(widget.getByRole("link")).toHaveAttribute("href", "/contact?bouquet=Golden%20Hour");
        await expect(widget.getByRole("progressbar")).toHaveAttribute("value", "3");
        await widget.getByRole("button", { name: "Next offer" }).click();
        await expect(widget.getByRole("heading")).toHaveText("Winter in Bloom");
    });

});

test("static images load without any florist styles, fonts or decorations", async ({ page }) => {
    const themeRequests: string[] = [];
    page.on("request", request => {
        if (/\/assets\/banner\/.*\.(css|woff2|svg)$/.test(request.url())) themeRequests.push(request.url());
    });
    const widget = await openBanner(page, gallery);
    await expect(widget.getByRole("button")).toHaveCount(0);
    await expect(widget.locator("img")).toHaveCount(gallery.data.slides.length);
    for (const { image } of gallery.data.slides) {
        const photo = widget.getByAltText(image.alt);
        await expect(photo).toBeVisible();
        await expect(photo).toHaveAttribute("src", image.src);
        await expect.poll(() => photo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
    await page.evaluate(() => document.fonts.ready);
    expect(themeRequests).toEqual([]);
});

test("loads theme CSS on the first offer and restores the plain image on return", async ({ page }) => {
    const widget = await openBanner(page, mixed);
    const photo = widget.getByAltText("Photo 931168");
    const styles = page.locator('link[rel="stylesheet"][href*="/assets/banner/florist/"]');
    await expect(photo).toBeVisible();
    await expect(styles).toHaveCount(0);
    await widget.locator("[data-banner-next]").click();
    await expect(widget.locator(".florist-offer")).toHaveCSS("display", "grid");
    await expect(styles.first()).toBeAttached();
    await widget.locator("[data-banner-prev]").click();
    await expect(photo).toBeVisible();
    await expect(widget.locator(".florist-offer")).toHaveCount(0);
});

async function expectSlidesToBeVisible(
    banner: Locator
): Promise<void> {
    const slides = banner.locator('[data-banner-slide]');
    await expect(slides.first()).toBeVisible();
}