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

    test("The image banner shows the first slide of the configured set", async () => {
        await expectSlidesToBeVisible(widget);
    });

    test("Visitors can go directly to a selected banner image", async () => {
        await widget.locator(".re-banner-navigation span").last().click();
        await expect(widget.getByAltText("Photo 931179")).toBeVisible();
    });

    test.describe('mobile behaviour', () => {

        test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });

        test("Advancing the banner displays the next image", async () => {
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
            expect(srcAfter).toBe(plain.data.slides[1]!.image.src);
        });



        test("Going back in the banner restores the previous image", async () => {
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


        test("Repeated banner navigation keeps exactly one slide active", async () => {


            const next = widget.locator('[data-banner-next]');
            const prev = widget.locator('[data-banner-prev]');

            for (let i = 0; i < 5; i++) {
                await next.click();
                await expect(widget.locator('[data-banner-active="true"]')).toHaveCount(1);

                await prev.click();
                await expect(widget.locator('[data-banner-active="true"]')).toHaveCount(1);
            }
        });

        test("Reloading the banner preserves the slide count and one active slide", async ({page}) => {
            await expectSlidesToBeVisible(widget);

            await page.reload();

            await expectSlidesToBeVisible(widget);
            await expect(widget.locator('[data-banner-active="true"]')).toHaveCount(1);
        });

    });
});

test.describe("Banner offers", () => {
    let widget: Locator;

    test.beforeEach(async ({ page }) => {
        widget = await openBanner(page, florist);
    });

    test.describe("mobile behaviour", () => {
        test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });

        test("Keyboard users can change banner offers without losing focus", async () => {
            const next = widget.locator('[data-banner-next]');
            await next.press("ArrowRight");
            await expect(widget.getByRole("heading")).toHaveText("Blush Bouquet");
            await expect(next).toBeFocused();
            await next.press("ArrowLeft");
            await expect(widget.getByRole("heading")).toHaveText("Winter in Bloom");
        });

        test("Banner offers remain readable without horizontal scrolling on narrow screens", async ({ page }) => {
            for (const width of [320, 375, 430]) {
                await page.setViewportSize({ width, height: 740 });
                await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
                await expect(widget.getByRole("heading")).toBeVisible();
                await expect(widget.getByRole("link")).toBeVisible();
                await expect(widget.locator("img")).toBeVisible();
                await widget.locator("[data-banner-next]").tap();
            }
        });
    });

    test("Banner navigation wraps between offers and updates the price and enquiry link", async () => {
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

test("A static banner gallery displays all configured images without navigation", async ({ page }) => {
    const widget = await openBanner(page, gallery);
    await expect(widget.getByRole("button")).toHaveCount(0);
    await expect(widget.locator("img")).toHaveCount(gallery.data.slides.length);
    for (const { image } of gallery.data.slides) {
        const photo = widget.getByAltText(image.alt);
        await expect(photo).toBeVisible();
        await expect(photo).toHaveAttribute("src", image.src);
        await expect.poll(() => photo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
});

test("Visitors can move between an image and a banner offer and return to the original image", async ({ page }) => {
    const widget = await openBanner(page, mixed);
    const photo = widget.getByAltText("Photo 931168");
    const offer = widget.getByRole("heading", {name: "Blush Bouquet"});
    await expect(photo).toBeVisible();
    await widget.locator("[data-banner-next]").click();
    await expect(offer).toBeVisible();
    await expect(photo).toBeHidden();
    await widget.locator("[data-banner-prev]").click();
    await expect(photo).toBeVisible();
    await expect(offer).toBeHidden();
});

test("The banner follows the configured gallery and carousel modes as the available width changes", async ({page}) => {
    await page.setViewportSize({width: 1280, height: 800});
    const widget = await openBanner(page, gallery);
    const images = widget.getByRole("img");
    await expect(images).toHaveCount(3);
    await page.setViewportSize({width: 375, height: 740});
    await expect(images).toHaveCount(1);
    await expect(widget.locator("[data-banner-next]")).toBeVisible();
    await page.setViewportSize({width: 1280, height: 800});
    await expect(images).toHaveCount(3);
    await expect(widget.getByRole("button")).toHaveCount(0);
});

test("Grouped banner navigation wraps after the last partial group", async ({page}) => {
    await page.setViewportSize({width: 1280, height: 800});
    const settings = {...plain.data.settings, visibleSlides: 2};
    const widget = await openBanner(page, {data: {...plain.data, settings}});
    const next = widget.locator("[data-banner-next]");
    await expect(widget.getByRole("img")).toHaveCount(2);
    await next.click();
    await expect(widget.getByRole("img")).toHaveCount(1);
    await expect(widget.getByAltText("Photo 931179")).toBeVisible();
    await next.click();
    await expect(widget.getByAltText("Photo 931168")).toBeVisible();
    await expect(widget.getByAltText("Photo 931176")).toBeVisible();
});

test("A single banner image retains its alternative text and responsive sources without navigation", async ({page}) => {
    const image = {...plain.data.slides[0]!.image, srcset: "/assets/banner/florist/931168.webp 1600w", sizes: "100vw"};
    const widget = await openBanner(page, {data: {...plain.data, slides: [{image}]}});
    const photo = widget.getByAltText(image.alt);
    await expect(photo).toHaveAttribute("srcset", image.srcset);
    await expect(photo).toHaveAttribute("sizes", image.sizes);
    await expect(widget.getByRole("button")).toHaveCount(0);
    await expect(widget.locator(".re-banner-navigation")).toHaveCount(0);
});

async function expectSlidesToBeVisible(
    banner: Locator
): Promise<void> {
    const slides = banner.locator('[data-banner-slide]');
    await expect(slides).toHaveCount(1);
    await expect(slides.locator("img")).toBeVisible();
    await expect(slides.locator("img")).toHaveAttribute("src", plain.data.slides[0]!.image.src);
    await expect(banner.locator(".re-banner-navigation span")).toHaveCount(plain.data.slides.length);
}