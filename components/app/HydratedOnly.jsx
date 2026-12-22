'use client';

import useHydrated from "@/hooks/useHydrated";

// 하이드레이션 뒤에만 children 을 그린다. 서버 렌더와 하이드레이션 렌더에서는 그리지 않는다
// 회원 홈이 서버에서 지금 센터를 확인하지 못했을 때 쓴다. CenterGuard 가 홈은 하이드레이션 전에도 그리게 둬서, 확인하지 못한 홈은 예전처럼 하이드레이션 뒤 CenterGuard 의 확인을 거쳐 그린다
// 대표 웹 대시보드의 문의 패널(InquiryPanel)도 쓴다. 서버 HTML 과 하이드레이션 때 받는 중인지가 달라질 수 있는 화면이다 (대시보드 page.jsx)
export default function HydratedOnly({children}) {
    return useHydrated() ? children : null;
}
