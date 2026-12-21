'use client';

import useHydrated from "@/hooks/useHydrated";

export default function HydratedOnly({children}) {
    return useHydrated() ? children : null;
}
