import { isValidElement } from "react";
import type { BannerSlideProps } from "./Types";
import { Image } from "./BannerSlide/Image.tsx";
import { OfferCopy } from "./BannerSlide/OfferCopy.tsx";
import { Controls } from "./BannerSlide/Controls.tsx";

export const BannerSlide = ({ slide, isActive, visibleSlides = 1, tileMode, navigation }: BannerSlideProps) => {
    const { jsx } = slide;

    const wrapperStyle = tileMode
        ? { flex: `0 0 calc((100% - ${(visibleSlides - 1) * 16}px) / ${visibleSlides})` }
        : undefined;


    return (
        <section
            className={`re-banner-slide${tileMode ? " re-banner-slide--tile" : ""}${jsx ? " offers" : ""}`}
            style={wrapperStyle}
            data-banner-slide
            data-banner-active={isActive || undefined}
        >
            {jsx && (
                <header className="copy">
                    {isValidElement(jsx) ? jsx : <OfferCopy offer={jsx} />}
                    {navigation && <Controls {...navigation} />}
                </header>
            )}
            <Image slide={slide} />
        </section>
    );
};
