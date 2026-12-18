import { LocalInstanceStateContext } from "../../activity/Context/ActivityContext.tsx";
import { WidgetWrapper } from "../WidgetWrapper.tsx";

// Server previews have no browser activity or host instance.
const previewActivity = { log: () => undefined };
export const WidgetView = ({ contract }: { contract?: unknown }) => (
    <LocalInstanceStateContext.Provider value={previewActivity}>
        <WidgetWrapper contract={contract} />
    </LocalInstanceStateContext.Provider>
);
