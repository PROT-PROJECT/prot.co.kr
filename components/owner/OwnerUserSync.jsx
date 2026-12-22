'use client';

import {useEffect, useRef} from "react";
import useAuth from "@/hooks/useAuth";

/*
 * 대표 웹을 열 때 저장된 대표 내 정보(useAuth('owner') 의 user)를 서버 값(GET /api/owner/owners/me)으로 한 번 맞춘다
 * 대표 API 는 이번에 연 페이지에서 내 정보를 맞춘 뒤부터 그 지금 센터를 요청마다 보내고 그 지점으로 일한다 (axiosInstance, 00 공통 규칙 지금 센터)
 *   맞추기 전 요청과 이 요청은 센터를 보내지 않아 서버에 저장된 지금 센터(마지막으로 헬스장 바꾸기로 고른 지점)로 일하므로, 새로 연 탭은 그 지점으로 열린다
 *   맞춘 뒤에는 다른 탭에서 지점을 바꿔도 이 탭은 보던 지점으로 일한다
 * 화면 안에서 옮길 때는 이 틀이 남아 다시 맞추지 않는다. 저장된 내 정보가 없으면 부르지 않는다. 401 은 axios 가 로그인 화면으로 보낸다
 */
export default function OwnerUserSync({children}) {
    const {isAuthenticated, refreshUser} = useAuth('owner');
    const isStartedRef = useRef(false);

    useEffect(() => {
        if (!isAuthenticated || isStartedRef.current) return;
        isStartedRef.current = true;

        // 응답 없음, 5xx 는 axios 가 알림으로 띄운다
        refreshUser();
    // 로그인 정보를 읽은 뒤 한 번 맞춘다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated]);

    return children;
}
