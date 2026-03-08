import { JustConfig } from "./config.entity";

export type ApplicationSettingEntity = {
    key: "APPLICATION_SETTING",
    value: {
        name: string;
        description: string | null;
        version: string | null;
        logoUrl: string | null;
        faviconUrl: string | null;
        copyright: string | null;
    }
} & JustConfig
