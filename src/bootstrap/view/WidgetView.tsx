import { WidgetActivity } from "@reactedge/framework/activity";
import { LocalInstanceStateContext } from "../../activity/Context/ActivityContext.tsx";
import { readPreviewConfig, WIDGET_ID } from "../config/Config.ts";
import { Banner } from "../../components/Banner.tsx";

// Server previews have no host element from which to read an instance ID.
export const WidgetView = ({ contract }: { contract?: unknown }) => (
    <LocalInstanceStateContext.Provider value={new WidgetActivity(WIDGET_ID)}>
        <Banner config={readPreviewConfig(contract)} />
    </LocalInstanceStateContext.Provider>
);
