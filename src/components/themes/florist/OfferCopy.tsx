import { SunIcon } from "./SunIcon.tsx";
import type { Offer } from "../../../bootstrap/config/ConfigSchema.ts";
import { Arrow } from "./Arrow.tsx";

export function OfferCopy({ offer }: { offer: Offer }) {
    return (
        <>
            <p className="label">
                <SunIcon />
                {offer.label}
            </p>
            <h2>
                {offer.heading} <em>{offer.emphasis}</em>
            </h2>
            <p>{offer.description}</p>
            <a className="button" href={offer.action.href} aria-label={`${offer.action.label} about ${offer.heading} ${offer.emphasis}`}>
                {offer.action.label}
                <Arrow />
            </a>
        </>
    );
}
