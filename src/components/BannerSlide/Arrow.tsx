export function Arrow({ left = false }: { left?: boolean }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path transform={left ? "rotate(180 12 12)" : undefined} d="M5 12h14m-7-7 7 7-7 7" />
        </svg>
    );
}
