'use client';

import {useRef} from "react";
import {useDispatch, useSelector} from "react-redux";
import {useQueryClient} from "@tanstack/react-query";
import {actions} from "@/app/store";
import useAppPluginListener from "@/hooks/useAppPluginListener";
import useAuth from "@/hooks/useAuth";
import usersApi from "@/lib/api/usersApi";
import {BACKGROUND_REQUEST_HANDLING_401_CONFIG} from "@/lib/util/constants";
import {refetchStaleActiveQueries} from "@/lib/util/utils";

export default function AppResumeRefetch() {
    const queryClient = useQueryClient();
    const dispatch = useDispatch();
    const {user} = useAuth();
    const isUserSynced = useSelector(state => state.app.centerSyncedGuards.api === true);
    const storedUserRef = useRef(null);
    storedUserRef.current = user;
    const isRefreshingRef = useRef(false);

    const refreshStoredUser = () => {
        if (isRefreshingRef.current) return;
        isRefreshingRef.current = true;
        const requestedUser = storedUserRef.current;

        usersApi.me(BACKGROUND_REQUEST_HANDLING_401_CONFIG)
            .then(response => {
                if (storedUserRef.current !== requestedUser) return;
                dispatch(actions.setUser({guard: 'api', user: response.data.data}));
            })
            .catch(error => console.error('내 정보를 다시 받지 못했습니다.', error))
            .finally(() => {
                isRefreshingRef.current = false;
            });
    };

    useAppPluginListener('appStateChange', ({isActive}) => {
        if (!isActive) return;

        refetchStaleActiveQueries(queryClient);
        if (isUserSynced) refreshStoredUser();
    });

    return null;
}
