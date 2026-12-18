import { isValidElement } from "react";
import type { BannerSlide } from "../Types.ts";

export function Image({ slide }: { slide: BannerSlide }) {
    const { image, title, jsx } = slide;
    const offer = isValidElement(jsx) ? undefined : jsx;
    const focal = image.focalPoint;
    const objectPosition = focal ? `${focal.x * 100}% ${focal.y * 100}%` : undefined;

    return (
        <figure className={jsx ? "visual" : "re-zoom-container"}>
            <img
                src={image.src}
                srcSet={image.srcset}
                sizes={image.sizes}
                alt={image.alt ?? title?.text ?? ""}
                style={{ objectPosition }}
                className="re-banner-image"
            />
            {offer && (
                <figcaption className="price">
                    From <b>{offer.price}</b>
                </figcaption>
            )}
        </figure>
    );
}
