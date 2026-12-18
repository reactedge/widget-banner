import { renderToString } from "react-dom/server";
import { WidgetView } from "../view/WidgetView.tsx";

export const renderHtml = (config: unknown): string => renderToString(<WidgetView contract={config} />);
