'use client';

import {useEffect, useRef} from "react";
import useAuth from "@/hooks/useAuth";

export default function OwnerUserSync({children}) {
    const {isAuthenticated, refreshUser} = useAuth('owner');
    const isStartedRef = useRef(false);

    useEffect(() => {
        if (!isAuthenticated || isStartedRef.current) return;
        isStartedRef.current = true;

        refreshUser();
    }, [isAuthenticated]);

    return children;
}
