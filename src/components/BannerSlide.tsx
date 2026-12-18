import { isValidElement } from "react";
import type { BannerSlideProps } from "./Types";
import { Image } from "./BannerSlide/Image.tsx";
import { FloristOffer } from "./themes/florist/FloristOffer.tsx";
import { getFloristOffer } from "./BannerSlide/offer.ts";

export const BannerSlide = ({ slide, isActive, visibleSlides = 1, tileMode, navigation }: BannerSlideProps) => {
    const { jsx } = slide;
    const offer = getFloristOffer(jsx);

    const wrapperStyle = tileMode
        ? { flex: `0 0 calc((100% - ${(visibleSlides - 1) * 16}px) / ${visibleSlides})` }
        : undefined;

    return (
        <section
            className={`re-banner-slide${tileMode ? " re-banner-slide--tile" : ""}${offer ? " re-banner-florist" : ""}`}
            style={wrapperStyle}
            data-banner-slide
            data-banner-active={isActive || undefined}
        >
            {offer ? (
                <FloristOffer slide={slide} offer={offer} navigation={navigation} />
            ) : (
                <>
                    {isValidElement(jsx) && jsx}
                    <figure className="re-zoom-container">
                        <Image slide={slide} />
                    </figure>
                </>
            )}
        </section>
    );
};
