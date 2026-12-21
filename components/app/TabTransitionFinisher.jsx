'use client';

import {useEffect} from "react";
import {usePathname} from "next/navigation";
import {finishTabTransition} from "@/lib/util/tabTransition";

export default function TabTransitionFinisher() {
    const pathname = usePathname();

    useEffect(() => {
        finishTabTransition();
    }, [pathname]);

    return null;
}
