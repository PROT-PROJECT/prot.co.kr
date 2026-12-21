'use client';

import { QueryClientProvider, QueryClient, keepPreviousData } from "@tanstack/react-query";
import { useState } from "react";

export default function QueryProvider({ children, staleTime = 1000 * 30 }) {
    const [queryClient] = useState(() => new QueryClient({
        defaultOptions: {
            queries: {
                retry: 0,
                staleTime,
                refetchOnWindowFocus: false,
                placeholderData: keepPreviousData,
            },
        },
    }));

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
