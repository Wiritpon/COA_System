import React, { createContext, useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { client } from "../../client";

interface HealthStatus {
    isOnline: boolean;
    isLoading: boolean;
    timestamp?: string;
    error?: any;
}

const HealthCheckContext = createContext<HealthStatus | undefined>(undefined);

export const HealthCheckProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { data, isError, isLoading, isFetching, error } = useQuery({
        queryKey: ["healthCheck"],
        queryFn: async () => {
            const { data, error } = await client.api.health.get();
            if (error) throw error;
            return data;
        },
        refetchInterval: 10000, // Check every 10 seconds for better responsiveness
        retry: 3,
        refetchOnWindowFocus: true,
        refetchIntervalInBackground: true,
    });

    const isOnline = !!data && typeof data === 'object' && 'status' in data && data.status === "online";

    const status: HealthStatus = {
        isOnline: isOnline && !isError,
        isLoading: isLoading || (isFetching && !data),
        timestamp: (data as any)?.timestamp,
        error: isError ? error : undefined,
    };

    return (
        <HealthCheckContext.Provider value={status}>
            {children}
        </HealthCheckContext.Provider>
    );
};

export const useHealthCheck = () => {
    const context = useContext(HealthCheckContext);
    if (context === undefined) {
        throw new Error("useHealthCheck must be used within a HealthCheckProvider");
    }
    return context;
};
