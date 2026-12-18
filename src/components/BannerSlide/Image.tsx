import type { BannerSlide } from "../Types.ts";

export function Image({ slide }: { slide: BannerSlide }) {
    const { image, title } = slide;
    const focal = image.focalPoint;
    const objectPosition = focal ? `${focal.x * 100}% ${focal.y * 100}%` : undefined;

    return (
        <img
            src={image.src}
            srcSet={image.srcset}
            sizes={image.sizes}
            alt={image.alt ?? title?.text ?? ""}
            style={{ objectPosition }}
            className="re-banner-image"
        />
    );
}
