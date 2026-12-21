'use client';

import {createContext, useContext, useEffect, useRef, useState} from "react";
import {usePathname} from "next/navigation";
import {matchMutation, useQueryClient} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import {refetchStaleActiveQueries} from "@/lib/util/utils";

export const selectTrainerCenterMutationKey = ['trainer', 'centers', 'select'];

const TrainerUserSyncContext = createContext({isChecked: false, isRefreshing: false, waitForSync: () => Promise.resolve(), markSynced: () => {}});

const SYNC_INTERVAL = 1000 * 30;

export default function TrainerUserSync({children}) {
    const {user, isAuthenticated, refreshUser} = useAuth('trainer');
    const queryClient = useQueryClient();
    const pathname = usePathname();
    const [isChecked, setIsChecked] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const lastSyncedAtRef = useRef(null);
    const isRefreshingRef = useRef(false);
    const syncPromiseRef = useRef(null);
    const skippedAfterSyncRef = useRef(null);
    const centerIdRef = useRef(null);
    centerIdRef.current = user?.center_id;

    const syncUser = (afterSync = () => {}) => {
        if (isRefreshingRef.current) return;
        if (queryClient.isMutating({mutationKey: selectTrainerCenterMutationKey}) > 0) {
            skippedAfterSyncRef.current = afterSync;
            return;
        }
        if (lastSyncedAtRef.current !== null && Date.now() - lastSyncedAtRef.current < SYNC_INTERVAL) {
            afterSync();
            return;
        }
        isRefreshingRef.current = true;
        setIsRefreshing(true);
        const previousCenterId = centerIdRef.current;

        syncPromiseRef.current = refreshUser()
            .then((refreshedUser) => {
                lastSyncedAtRef.current = Date.now();
                setIsChecked(true);
                if (refreshedUser.center_id !== previousCenterId) queryClient.invalidateQueries({queryKey: ['trainer']});
                afterSync();
            })
            .finally(() => {
                isRefreshingRef.current = false;
                setIsRefreshing(false);
                syncPromiseRef.current = null;
            });
    };

    const waitForSync = () => (syncPromiseRef.current === null ? Promise.resolve() : syncPromiseRef.current.catch(() => {}));

    const markSynced = () => {
        lastSyncedAtRef.current = Date.now();
        skippedAfterSyncRef.current = null;
        setIsChecked(true);
    };

    useEffect(() => queryClient.getMutationCache().subscribe((event) => {
        if (event.type !== 'updated' || event.action.type !== 'error' || skippedAfterSyncRef.current === null) return;
        if (!matchMutation({mutationKey: selectTrainerCenterMutationKey}, event.mutation)) return;

        const afterSync = skippedAfterSyncRef.current;
        skippedAfterSyncRef.current = null;
        syncUser(afterSync);
    }), [queryClient]);

    useEffect(() => {
        if (isAuthenticated) syncUser();
    }, [isAuthenticated, pathname]);

    useEffect(() => {
        const syncWhenVisible = () => {
            if (document.visibilityState === 'visible' && isAuthenticated) syncUser(() => refetchStaleActiveQueries(queryClient));
        };
        document.addEventListener('visibilitychange', syncWhenVisible);
        return () => document.removeEventListener('visibilitychange', syncWhenVisible);
    }, [isAuthenticated]);

    return (
        <TrainerUserSyncContext.Provider value={{isChecked, isRefreshing, waitForSync, markSynced}}>
            {children}
        </TrainerUserSyncContext.Provider>
    );
}

export function useTrainerUserSync() {
    return useContext(TrainerUserSyncContext);
}
