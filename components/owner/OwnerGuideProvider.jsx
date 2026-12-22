'use client';

import {createContext, useCallback, useContext, useState} from "react";
import OwnerGuideTour from "@/components/owner/OwnerGuideTour";
import {getGuideSeenStorageKey} from "@/components/owner/ownerStartGuide";
import useAuth from "@/hooks/useAuth";
import {saveLocalStorageValue} from "@/hooks/useLocalStorageValue";
import {formatDate} from "@/lib/util/utils";

// 대표 웹 코치마크(시작 가이드 안내, OwnerGuideTour)를 여닫는 자리
// 왼쪽 메뉴와 머리줄이 있는 화면들의 틀((console) 레이아웃)에 둬서 코치마크가 화면을 옮겨도 이어진다
// 대시보드 시작 가이드 카드가 처음 로그인한 대표에게 띄우고, 카드의 가이드 다시 보기로 다시 띄운다 (DashboardStartGuideCard)
// 끝까지 보거나 건너뛰면 본 날을 대표 계정마다 이 기기에 남겨 다시 띄우지 않는다 (회원앱 처음 로그인시 광고 배너와 같은 방식, 정해야할것 회원-21)
const OwnerGuideContext = createContext(null);

export default function OwnerGuideProvider({children}) {
    const {user} = useAuth('owner');
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    // 저장된 내 정보가 없으면(이 기기 저장소를 지운 때 등) 대표 id 가 없다. 그때는 코치마크를 저절로 띄우지 않고(DashboardStartGuideCard) 본 날도 남기지 않는다
    const ownerId = user?.id;

    const openGuide = useCallback(() => setIsGuideOpen(true), []);

    // 먼저 닫고 본 날을 남긴다. 저장소에 쓰지 못해 오류가 나도(저장 공간이 찬 때 등) 화면을 덮은 코치마크는 닫힌다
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

// 대표 웹 화면에서 코치마크를 연다
// ownerId: 로그인한 대표 id (서버 렌더와 저장된 내 정보가 없을 때는 undefined), isGuideOpen: 코치마크가 열려 있는지, openGuide: 첫 단계부터 연다
export function useOwnerGuide() {
    return useContext(OwnerGuideContext);
}
