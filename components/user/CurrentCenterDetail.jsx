'use client';

import CenterDetail from "@/components/app/CenterDetail";
import useMe from "@/hooks/useMe";

// 회원앱 소식 머리줄(13 화면별 API 32)의 센터명. 저장된 내 정보(useAuth 의 user)의 지금 센터(center)를 그리고, 누르면 그 센터의 자세히보기 시트(GET /api/centers/{center})를 띄운다
// 수정본 홈은 인사말 줄이 없어지고 센터명이 운동 카드 안으로 들어가서(HomeWorkoutCard) 소식만 쓴다
// CenterGuard 가 저장된 내 정보에 센터가 있을 때만 소식을 그려서 내 정보와 지금 센터(center)는 늘 있다
export default function CurrentCenterDetail() {
    const me = useMe();

    return <CenterDetail centerId={me.center.id} centerName={me.center.name}/>;
}
