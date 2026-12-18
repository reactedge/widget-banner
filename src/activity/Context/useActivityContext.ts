import {useContext} from "react";
import {LocalInstanceStateContext} from "./ActivityContext.tsx";
import type {Activity} from "@reactedge/framework/activity";

export function useActivityContext(): Activity {
    const context = useContext(LocalInstanceStateContext);
    if (!context) {
        throw new Error("useInstanceState must be used within InstanceStateProvider");
    }
    return context;
}