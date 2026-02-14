import { createContext, useContext, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { client } from "../../client";
import { UserEntity } from "../../modules/core/domains/entities/user.entity";

interface CurrentUserContextType {
    user: UserEntity | null;
    permissions: readonly string[];
    roles: readonly string[];
    modules: readonly string[];
    isLoading: boolean;
    refetch: () => void;
}

const CurrentUserContext = createContext<CurrentUserContextType | undefined>(undefined);

export function CurrentUserProvider({ children }: { children: React.ReactNode }) {
    const { data, isLoading, refetch } = useQuery({
        queryKey: ['me'],
        queryFn: async () => {
            const res = await client.api.me.post();
            if (res.status === 200 && res.data) {
                return res.data;
            }
            return null;
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
        retry: false
    });

    const value = {
        user: (data?.user && 'id' in data.user && typeof data.user.id === 'number') ? data.user as unknown as UserEntity : null,
        permissions: data?.permissions || [],
        roles: data?.roles || [],
        modules: data?.modules || [],
        isLoading,
        refetch
    };

    return (
        <CurrentUserContext.Provider value={value}>
            {children}
        </CurrentUserContext.Provider>
    );
}

export function useCurrentUser() {
    const context = useContext(CurrentUserContext);
    if (context === undefined) {
        throw new Error("useCurrentUser must be used within a CurrentUserProvider");
    }
    return context;
}
