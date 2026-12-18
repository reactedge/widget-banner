import {createContext} from "react";
import type {Activity} from "@reactedge/framework/activity";

export const LocalInstanceStateContext = createContext<Activity | undefined>(undefined);