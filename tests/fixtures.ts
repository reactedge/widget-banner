const images = [931168, 931176, 931179].map(id => ({
    image: { src: `/assets/banner/florist/${id}.webp`, alt: `Photo ${id}` },
}));

const settings = {
    mode: { desktop: "slider", tablet: "slider", mobile: "slider" },
    imageWidth: 1600,
    imageHeight: 2133,
};

export const plain = { data: { slides: images, settings } };
export const gallery = {
    data: { slides: images, settings: { ...settings, mode: { ...settings.mode, desktop: "static" } } },
};

const offers = [
    ["Winter in", "Bloom", "£35"],
    ["Blush", "Bouquet", "£30"],
    ["Golden", "Hour", "£40"],
] as const;

const slides = offers.map(([heading, emphasis, price], index) => ({
    ...images[index],
    jsx: {
        type: "offer",
        label: "Seasonal offer",
        heading,
        emphasis,
        description: "Hand-tied flowers",
        price,
        action: { label: "Enquire now", href: `/contact?bouquet=${encodeURIComponent(heading + " " + emphasis)}` },
    },
}));

export const florist = { data: { slides, settings } };
export const mixed = { data: { slides: [images[0], slides[1]], settings } };
