import { FloristStyles } from "./FloristStyles.tsx";
import type { Offer } from "../../../bootstrap/config/ConfigSchema.ts";
import type { BannerSlide, NavigationProps } from "../../Types.ts";
import { Image } from "../../BannerSlide/Image.tsx";
import { Controls } from "./Controls.tsx";
import { OfferCopy } from "./OfferCopy.tsx";

type Props = {
    slide: BannerSlide;
    offer: Offer;
    navigation?: NavigationProps | undefined;
};

export function FloristOffer({ slide, offer, navigation }: Props) {
    return (
        <section className="florist-offer">
            <FloristStyles />
            <header className="copy">
                <OfferCopy offer={offer} />
                {navigation && <Controls {...navigation} />}
            </header>
            <figure className="visual">
                <Image slide={slide} />
                <figcaption className="price">
                    From <b>{offer.price}</b>
                </figcaption>
            </figure>
        </section>
    );
}
