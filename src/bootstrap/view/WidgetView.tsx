import { WidgetActivity } from "@reactedge/framework/activity";
import { LocalInstanceStateContext } from "../../activity/Context/ActivityContext.tsx";
import { WIDGET_ID } from "../config/Config.ts";
import { WidgetWrapper } from "../WidgetWrapper.tsx";

// Server previews have no host element from which to read an instance ID.
export const WidgetView = ({ contract }: { contract?: unknown }) => (
    <LocalInstanceStateContext.Provider value={new WidgetActivity(WIDGET_ID)}>
        <WidgetWrapper contract={contract} />
    </LocalInstanceStateContext.Provider>
);
