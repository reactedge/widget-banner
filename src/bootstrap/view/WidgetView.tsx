import { WidgetRoot } from "../widget-root.tsx";

export const WidgetView = ({ contract }: { contract?: unknown }) => (
    <WidgetRoot contract={contract} bootstrap={undefined} />
);
