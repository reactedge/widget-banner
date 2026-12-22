import { renderToString } from "react-dom/server";
import { WidgetComponent } from "./WidgetComponent.tsx";

export const renderHtml = (contract: unknown): string => {
    return renderToString(<WidgetComponent contract={contract} />);
};
