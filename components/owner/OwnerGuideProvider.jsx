'use client';

import {createContext, useCallback, useContext, useState} from "react";
import OwnerGuideTour from "@/components/owner/OwnerGuideTour";
import {getGuideSeenStorageKey} from "@/components/owner/ownerStartGuide";
import useAuth from "@/hooks/useAuth";
import {saveLocalStorageValue} from "@/hooks/useLocalStorageValue";
import {formatDate} from "@/lib/util/utils";

const OwnerGuideContext = createContext(null);

export default function OwnerGuideProvider({children}) {
    const {user} = useAuth('owner');
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    const ownerId = user?.id;

    const openGuide = useCallback(() => setIsGuideOpen(true), []);

    const closeGuide = useCallback(() => {
        setIsGuideOpen(false);
        if (ownerId !== undefined) saveLocalStorageValue(getGuideSeenStorageKey(ownerId), formatDate(new Date()));
    }, [ownerId]);

    return (
        <OwnerGuideContext.Provider value={{ownerId, isGuideOpen, openGuide}}>
            {children}
            {isGuideOpen && <OwnerGuideTour onClose={closeGuide}/>}
        </OwnerGuideContext.Provider>
    );
}

export function useOwnerGuide() {
    return useContext(OwnerGuideContext);
}
