import { getFloristOffer } from "./BannerSlide/offer.ts";
import { useEffect, useState } from "react";
import type { BannerSliderProps } from "./Types.ts";
import { BannerSlide } from "./BannerSlide.tsx";
import { NavigationArrows } from "./NavigationArrows.tsx";
import { NavigationDots } from "./NavigationDots.tsx";
import { useActivityContext } from "../activity/Context/useActivityContext.ts";

export const BannerSlider = ({ slides, visibleSlides }: BannerSliderProps) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const activity = useActivityContext()

    const totalGroups = Math.ceil(slides.length / visibleSlides);

    const start = currentIndex * visibleSlides;
    const end = start + visibleSlides;

    const tileMode = visibleSlides > 1;

    useEffect(() => {
        activity.log('banner_slider', 'Banner Slider', {
            start,
            end,
            totalGroups,
            tileMode,
            visibleSlides
        });
    }, [activity, end, start, tileMode, totalGroups, visibleSlides]);

    const navigation = { current: currentIndex, total: totalGroups, onChange: setCurrentIndex };
    const inline = !tileMode && !!getFloristOffer(slides[start]?.jsx);
    return (
        <section className="re-banner-media" aria-roledescription="carousel" aria-label="Banner">
            <section className="re-banner-viewport" aria-label="Slides">
                <section className={`re-banner-track re-banner-track--${tileMode ? "tiles" : "single"}`} aria-live="polite">
                    {slides.slice(start, end).map((slide, i) => (
                        <BannerSlide
                            key={i}
                            slide={slide}
                            isActive={i === 0}
                            tileMode={tileMode}
                            visibleSlides={visibleSlides}
                            navigation={inline && totalGroups > 1 ? navigation : undefined}
                        />
                    ))}
                    {!inline && totalGroups > 1 && <NavigationArrows {...navigation} />}
                </section>
            </section>
            {!inline && totalGroups > 1 && (
                <footer className="re-banner-navigation">
                    <NavigationDots {...navigation} />
                </footer>
            )}
        </section>
    );
};
