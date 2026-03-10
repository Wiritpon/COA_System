import { createContext, useContext, ReactNode, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { client } from "../../client";
import { ApplicationSettingResponseDto } from "../../modules/config/applications/dtos/application_setting.dto";

interface ApplicationContextType {
    settings: ApplicationSettingResponseDto | null;
    isLoading: boolean;
    refetch: () => void;
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

export function ApplicationProvider({ children }: { children: ReactNode }) {
    const { data: settings, isLoading, refetch } = useQuery({
        queryKey: ['application-setting'],
        queryFn: async () => {
            // @ts-ignore - Hyphenated keys might not be correctly typed in Eden Treaty if not re-generated
            const res = await client.api.configs["application-setting"].get();
            if (res.status === 200 && res.data) {
                return res.data as ApplicationSettingResponseDto;
            }
            return null;
        },
        staleTime: 1000 * 60 * 10, // 10 minutes
    });

    useEffect(() => {
        if (settings?.name) {
            document.title = settings.name;
        }
    }, [settings?.name]);

    useEffect(() => {
        if (settings?.faviconUrl) {
            let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
            if (!link) {
                link = document.createElement('link');
                link.rel = 'icon';
                document.head.appendChild(link);
            }
            link.href = settings.faviconUrl;
        }
    }, [settings?.faviconUrl]);

    const value = {
        settings: settings || null,
        isLoading,
        refetch
    };

    return (
        <ApplicationContext.Provider value={value}>
            {children}
        </ApplicationContext.Provider>
    );
}

export function useApplication() {
    const context = useContext(ApplicationContext);
    if (context === undefined) {
        throw new Error("useApplication must be used within an ApplicationProvider");
    }
    return context;
}
