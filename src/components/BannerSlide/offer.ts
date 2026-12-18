import { isValidElement } from "react";
import type { BannerSlide } from "../Types.ts";

export function getOffer(jsx: BannerSlide["jsx"]) {
    return !isValidElement(jsx) && jsx?.type === "offer" ? jsx : undefined;
}
