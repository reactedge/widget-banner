import { readWidgetConfig } from "./config/Config.ts";
import { useActivityContext } from "../activity/Context/useActivityContext.ts";
import { Banner } from "../components/Banner.tsx";

type Props = {
    contract?: unknown
    bootstrap?: unknown
};

export const WidgetWrapper = ({ contract }: Props) => {
    const config = readWidgetConfig(contract, useActivityContext());
    return <Banner config={config} />;
};
