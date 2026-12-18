import { ActivityContextProvider } from "../../activity/Context/ActivityContextProvider.tsx";
import { WidgetWrapper } from "../WidgetWrapper.tsx";

export const WidgetView = ({ contract }: { contract?: unknown }) => (
    <ActivityContextProvider>
        <WidgetWrapper contract={contract} />
    </ActivityContextProvider>
);
