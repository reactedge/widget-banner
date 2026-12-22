import {parseConfig, type WidgetConfig} from "./ConfigSchema.ts";
import type {WidgetActivity} from "@reactedge/framework/activity";

export type {WidgetConfig};
export const WIDGET_ID = 'banner';

export function readPreviewConfig(rawContract: unknown): WidgetConfig {
    return Object.freeze(parseConfig(rawContract).data);
}

export function readWidgetConfig(
    rawConfig: unknown,
    activity?: WidgetActivity
): WidgetConfig {
    try {
        const config = readPreviewConfig(rawConfig);

        activity?.log(
            'bootstrap',
            'Config resolved',
            {data: config}
        );

        return config;

    } catch (e) {
        activity?.log(
            'bootstrap',
            'Invalid widget contract',
            e instanceof Error? e.message: e,
            'error'
        );

        throw e;
    }
}
