'use client';

import {createContext, useContext, useEffect, useRef, useState} from "react";
import {usePathname} from "next/navigation";
import {matchMutation, useQueryClient} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import {APP_NETWORK_RETRY_EVENT} from "@/lib/util/constants";
import {refetchStaleActiveQueries} from "@/lib/util/utils";

/*
 * 저장된 트레이너 내 정보(useAuth('trainer') 의 user)를 서버 값(GET /api/trainer/trainers/me)으로 맞춘다. 트레이너앱 레이아웃이 화면 전체를 감싼다
 * 대표가 소속을 지우거나(퇴사, 센터에서 삭제) 다른 센터로 바꾸면 저장된 지금 센터가 서버와 달라진다 (정해야할것 02-G, 11-K)
 *   그대로 센터 API 를 부르면 '선택한 헬스장이 없습니다.' 가 API 마다 알림으로 뜬다. 그래서 맞추는 동안에는 센터 API 를 멈춘다 (useTrainerCenterStatus 의 canLoadCenterData)
 * 맞추는 때: 처음 열 때, 화면을 옮길 때와 앱이 다시 앞으로 올 때 마지막으로 맞춘 지 30초가 지났으면 (예전 내 정보 쿼리의 staleTime 과 같다)
 *   처음 열 때는 센터를 보내지 않아 서버에 저장된 지금 센터(어느 기기에서든 마지막으로 고른 센터)로 맞추고, 그 뒤로는 보던 센터를 보내 그 센터를 쓸 수 있으면 그대로 둔다 (00 공통 규칙 지금 센터)
 *   처음 맞추기에 실패하면(응답 없음 등) 다음 화면 이동이나 앱 복귀 때 다시 맞춘다
 * 앱이 다시 앞으로 오면 맞춘 뒤(맞출 때가 아니면 바로) 지금 화면의 쿼리 중 staleTime 이 지난 것을 다시 받는다 (회원앱의 AppResumeRefetch 와 같은 기준)
 *   맞추기 전에 받으면 지워진 센터로 센터 API 를 불러 알림이 뜬다. 맞춘 뒤 받을 때 센터 API 는 아직 멈춰 있어 걸러지고, 맞추기가 끝나 다시 켜질 때 TanStack Query 가 다시 받는다
 * 저장된 정보가 없으면(로그인, 가입 화면) 부르지 않는다. 401 은 axios 가 세션 만료 모달로, 응답 없음과 5xx 는 오류 화면으로 보낸다
 * 지금 센터 고르기(useSelectTrainerCenterMutation)와 겹치지 않게 한다. 고르기 전 센터로 받은 내 정보가 고르기 응답보다 늦게 오면 고른 센터를 덮어서다
 *   고르는 동안은 맞추지 않고, 고르기는 맞추는 중이면 끝난 뒤 보낸다 (waitForSync). 고르기 응답도 서버 값이라 맞춘 것으로 본다 (markSynced)
 *   고르기에 실패하면 고르는 동안 건너뛴 맞추기를 그때 한다. 앱을 연 순간 고르기가 먼저 시작되면 처음 맞추기를 건너뛰어 맞춘 적 없는 채(스켈레톤)로 남아서다
 *   알림 카드와 푸시가 앱을 연 때나 앱 복귀와 같은 순간에 고르므로 겹칠 수 있다 (정해야할것 확정된 것 트레이너연동-28)
 */
// 지금 센터 고르기 요청의 mutation 키 (useSelectTrainerCenterMutation). 이 요청이 도는 동안은 맞추지 않는다
export const selectTrainerCenterMutationKey = ['trainer', 'centers', 'select'];

const TrainerUserSyncContext = createContext({isChecked: false, isRefreshing: false, waitForSync: () => Promise.resolve(), markSynced: () => {}});

// 마지막으로 맞춘 뒤 다시 맞출 때까지 (밀리초)
const SYNC_INTERVAL = 1000 * 30;

export default function TrainerUserSync({children}) {
    const {user, isAuthenticated, refreshUser} = useAuth('trainer');
    const queryClient = useQueryClient();
    const pathname = usePathname();
    const [isChecked, setIsChecked] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const lastSyncedAtRef = useRef(null);
    const isRefreshingRef = useRef(false);
    // 맞추는 중인 요청. 끝나면 비운다 (waitForSync)
    const syncPromiseRef = useRef(null);
    // 센터를 고르는 동안 건너뛴 맞추기의 afterSync. 고르기에 실패하면 그때 맞추고, 성공하면 비운다 (markSynced)
    const skippedAfterSyncRef = useRef(null);
    // 앱 복귀 리스너가 예전 렌더의 user 를 들고 있어 마지막 지금 센터는 ref 로 읽는다
    const centerIdRef = useRef(null);
    centerIdRef.current = user?.center_id;

    // afterSync: 맞춘 뒤 할 일. 맞출 때가 아니면(마지막으로 맞춘 지 30초 안) 바로 한다
    const syncUser = (afterSync = () => {}) => {
        if (isRefreshingRef.current) return;
        // 센터를 고르는 중이면 맞추지 않는다. 고르기가 끝나면 내 정보와 트레이너앱 값을 고른 센터로 다시 받는다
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
                // 보던 센터를 쓸 수 없어(퇴사 처리, 센터 삭제) 서버가 저장된 지금 센터를 돌려줬으면 센터마다 다른 트레이너앱 값을 그 센터로 다시 받는다
                if (refreshedUser.center_id !== previousCenterId) queryClient.invalidateQueries({queryKey: ['trainer']});
                afterSync();
            })
            .finally(() => {
                isRefreshingRef.current = false;
                setIsRefreshing(false);
                syncPromiseRef.current = null;
            });
    };

    // 맞추는 중이면 끝날 때까지 기다린다. 맞추기에 실패해도 기다림은 끝난다
    const waitForSync = () => (syncPromiseRef.current === null ? Promise.resolve() : syncPromiseRef.current.catch(() => {}));

    // 지금 센터를 고른 응답으로 내 정보를 바꿨을 때 부른다. 이번에 연 뒤 맞춘 것으로 보고, 고른 화면으로 옮길 때 다시 맞추지 않는다
    const markSynced = () => {
        lastSyncedAtRef.current = Date.now();
        skippedAfterSyncRef.current = null;
        setIsChecked(true);
    };

    // 센터 고르기에 실패하면 고르는 동안 건너뛴 맞추기를 한다. 실패를 알리는 때는 고르기가 끝난 뒤라(TanStack Query 가 상태를 바꾼 뒤 알린다) 맞추기가 다시 건너뛰지 않는다
    useEffect(() => queryClient.getMutationCache().subscribe((event) => {
        if (event.type !== 'updated' || event.action.type !== 'error' || skippedAfterSyncRef.current === null) return;
        if (!matchMutation({mutationKey: selectTrainerCenterMutationKey}, event.mutation)) return;

        const afterSync = skippedAfterSyncRef.current;
        skippedAfterSyncRef.current = null;
        syncUser(afterSync);
    // syncUser 는 ref 와 렌더마다 같은 일을 하는 함수(refreshUser, 상태 바꾸기)만 써서 처음 그린 때의 것을 써도 된다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }), [queryClient]);

    useEffect(() => {
        if (isAuthenticated) syncUser();
    // 로그인 정보를 읽은 뒤와 화면을 옮길 때 맞춘다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated, pathname]);

    useEffect(() => {
        const syncWhenVisible = () => {
            if (document.visibilityState === 'visible' && isAuthenticated) syncUser(() => refetchStaleActiveQueries(queryClient));
        };
        document.addEventListener('visibilitychange', syncWhenVisible);
        return () => document.removeEventListener('visibilitychange', syncWhenVisible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated]);

    useEffect(() => {
        const retry = () => {
            if (isAuthenticated) syncUser();
        };
        window.addEventListener(APP_NETWORK_RETRY_EVENT, retry);
        return () => window.removeEventListener(APP_NETWORK_RETRY_EVENT, retry);
    });

    return (
        <TrainerUserSyncContext.Provider value={{isChecked, isRefreshing, waitForSync, markSynced}}>
            {children}
        </TrainerUserSyncContext.Provider>
    );
}

// 이번에 연 뒤 서버 값으로 맞췄는지(isChecked), 지금 맞추는 중인지(isRefreshing), 맞추기를 기다리는 함수(waitForSync), 센터를 고른 응답을 맞춘 것으로 보는 함수(markSynced)
export function useTrainerUserSync() {
    return useContext(TrainerUserSyncContext);
}
