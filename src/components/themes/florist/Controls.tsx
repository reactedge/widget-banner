import type { NavigationProps } from "../../Types.ts";
import { Arrow } from "./Arrow.tsx";

export function Controls({ current, total, onChange }: NavigationProps) {
    const step = (delta: number) => onChange((current + delta + total) % total);
    return (
        <footer className="controls" onKeyDown={event => {
            if (event.key === "ArrowRight") step(1);
            if (event.key === "ArrowLeft") step(-1);
        }}>
            <button type="button" aria-label="Previous offer" data-banner-prev onClick={() => step(-1)}>
                <Arrow left />
            </button>
            <button type="button" aria-label="Next offer" data-banner-next onClick={() => step(1)}>
                <Arrow />
            </button>
            <span>{String(current + 1).padStart(2, "0")}</span>
            <progress aria-label="Offer number" value={current + 1} max={total} />
            <span>{String(total).padStart(2, "0")}</span>
        </footer>
    );
}
