import { useEffect, useRef, useState } from "react";
import type { WidgetConfig } from "../bootstrap/config/Config.ts";
import { BannerSlider } from "./BannerSlider.tsx";
import { BannerStatic } from "./BannerStatic.tsx";
import { getVisibleSlides } from "../lib/vslide.ts";
import { resolveMode } from "../lib/media-queries.ts";

export function Banner({ config }: { config: WidgetConfig }) {
    const ref = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(1025);

    useEffect(() => {
        if (!ref.current) return;

        const observer = new ResizeObserver(([entry]) => {
            if (entry) setWidth(entry.contentRect.width);
        });

        observer.observe(ref.current);

        return () => observer.disconnect();
    }, []);

    const slider = resolveMode(width, config) === "slider";
    return (
        <div ref={ref}>
            {slider ? (
                <BannerSlider slides={config.slides} visibleSlides={getVisibleSlides(width, config.settings.visibleSlides)} />
            ) : (
                <BannerStatic slides={config.slides} config={config.settings} />
            )}
        </div>
    );
}
