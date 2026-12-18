import { isValidElement } from "react";
import type { BannerSlide } from "../Types.ts";

export function getFloristOffer(jsx: BannerSlide["jsx"]) {
    return !isValidElement(jsx) && jsx?.theme === "florist" ? jsx : undefined;
}
