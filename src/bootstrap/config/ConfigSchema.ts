import { isValidElement, type ReactElement } from "react";
import { z } from 'zod';

const ImageSchema = z.object({
    src: z.string(),
    srcset: z.string().optional(),
    sizes: z.string().optional(),
    alt: z.string().optional(),
}).strict().transform(image => normalizeOptionalFields(image, ["srcset", "sizes", "alt"]));

const text = z.string().trim().min(1);
const OfferSchema = z.strictObject({
    type: z.literal("offer"),
    theme: z.literal("florist").default("florist"),
    label: text,
    heading: text,
    emphasis: text,
    description: text,
    price: text,
    action: z.strictObject({
        label: text,
        href: z.union([z.httpUrl(), text.regex(/^\/(?![/\\])[^\s\\]*$/)]),
    }),
});

export type Offer = z.infer<typeof OfferSchema>;

const SlideSchema = z.object({
    image: ImageSchema,
    jsx: z.union([z.custom<ReactElement>(isValidElement), OfferSchema]).optional(),
}).strict();

export const WidgetConfigSchema = z.object({
    data: z.object({
        slides: z.array(SlideSchema).min(1),
        settings: z.object({
            mode: z.object({
                desktop: z.enum(['static', 'slider']),
                tablet: z.enum(['static', 'slider']),
                mobile: z.enum(['static', 'slider'])
            }).strict(),
            imageWidth: z.number(),
            imageHeight: z.number(),
            visibleSlides: z.number().optional().default(1),
            zoomActive: z.boolean().optional().default(false)
        }).strict()
    }).strict(),

}).strict();

export type SchemaWidgetConfig =
    z.infer<typeof WidgetConfigSchema>;

export type WidgetConfig = Readonly<SchemaWidgetConfig["data"]>;

export function parseConfig(
    input: unknown
): SchemaWidgetConfig {
    return WidgetConfigSchema.parse(input);
}

type Normalized<T, K extends keyof T> = Omit<T, K> & { [P in K]?: Exclude<T[P], undefined> };

export function normalizeOptionalFields<
    T extends Record<string, unknown>,
    K extends keyof T
>(
    data: T,
    optionalFields: K[]
): Normalized<T, K> {

    const result = { ...data };

    for (const field of optionalFields) {
        if (result[field] === undefined) {
            delete result[field];
        }
    }

    return result as Normalized<T, K>;
}