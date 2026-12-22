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

// 앱을 내렸다가 다시 열면 보던 화면의 데이터와 저장된 내 정보(useAuth 의 user)를 다시 받는다 (Capacitor App 플러그인의 appStateChange). 회원앱 레이아웃이 그린다
// 트레이너앱은 그리지 않는다. 트레이너앱은 앱 복귀 때 저장된 지금 센터를 서버 값으로 맞추는 동안 센터 API 를 멈추는데, 여기서 먼저 받으면 지워진 센터로 센터 API 를 불러 알림이 뜬다. 그래서 TrainerUserSync 가 맞춘 뒤 다시 받는다
// 공용 QueryProvider 는 창으로 돌아와도 다시 받지 않는다(refetchOnWindowFocus: false). 대표 웹, 관리자는 그대로 두고 앱만 다시 열릴 때 받는다
// 지금 화면에 쓰는 쿼리 중 staleTime 이 지난 것만 다시 받는다 (refetchStaleActiveQueries). 금방 돌아오면 다시 받지 않는다
// 내 정보는 페이지를 열 때(Splash, CenterGuard)와 회원이 바꿀 때(닉네임, 프로모션 수신 등)만 받아서, 앱을 끄지 않고 쓰면 대표가 바꾼 값이 들어오지 않는다. 그래서 앱이 다시 앞으로 올 때마다 받는다 (사용자 지시 12-11)
//   대표가 대표 웹 설정에서 비콘을 등록, 해제하면 앱을 다시 열 때 앱 비콘 체크인(AppBeaconCheckIn)이 바뀐 비콘으로 감지하거나 감지하지 않는다
//   이번에 연 페이지에서 서버 응답으로 내 정보를 맞춘 뒤에만 받는다 (app/store 의 centerSyncedGuards. 로그인, refreshUser, updateUser 가 켜고 로그아웃이 끈다)
//     페이지를 열 때 받는 요청과 겹치지 않고, 첫 화면(/)의 Splash 가 토큰이 무효(401)면 모달 없이 온보딩을 보여주는 것과 부딪히지 않는다 (처음 켤 때 권한 창을 닫아도 앱 복귀가 온다)
//   화면 뒤에서 받아서 실패해도 알림, 오류 화면을 띄우지 않고 다음 복귀 때 다시 받는다 (BACKGROUND_REQUEST_HANDLING_401_CONFIG)
//   받는 사이 저장된 내 정보가 바뀌었으면(헬스장 변경, 닉네임 수정 등의 응답) 그 전에 보낸 요청의 응답은 넣지 않는다. 넣으면 바꾼 값이 예전 값으로 돌아간다
//     useAuth 의 refreshUser 는 받자마자 넣어서 이 확인을 할 수 없어 여기서 받고 넣는다
// 앱 안에서만 동작하고 웹 브라우저에서는 아무것도 하지 않는다 (useAppPluginListener)
export default function AppResumeRefetch() {
    const queryClient = useQueryClient();
    const dispatch = useDispatch();
    const {user} = useAuth();
    const isUserSynced = useSelector(state => state.app.centerSyncedGuards.api === true);
    // 응답이 올 때 그사이 저장된 내 정보가 바뀌었는지 마지막 렌더 값으로 본다
    const storedUserRef = useRef(null);
    storedUserRef.current = user;
    // 받는 중이면 다시 보내지 않는다 (권한 창, 카메라에서 돌아올 때처럼 앱 복귀가 잇따라 올 때)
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
