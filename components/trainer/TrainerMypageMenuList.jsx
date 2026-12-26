'use client';

import Link from "next/link";
import MenuRowContent from "@/components/app/MenuRowContent";
import ThemeModeMenuButton from "@/components/app/ThemeModeMenuButton";
import BookingPolicyMenuButton from "@/components/trainer/BookingPolicyMenuButton";
import {menuRowClassName} from "@/components/app/commonClassNames";
import useTrainerReviewSummaryQuery from "@/hooks/useTrainerReviewSummaryQuery";
import useTrainerSatisfactionQuery from "@/hooks/useTrainerSatisfactionQuery";

// 트레이너앱 마이(1:8441) 의 관리 메뉴. 회원 만족도 행의 '신규 N' 은 GET /api/trainer/satisfaction 의 new_count (회원 만족도 화면을 마지막으로 연 뒤 들어온 좋아요 수, 06)
// 신규가 없으면 신규 문구를 그리지 않는다. Figma 에 없는 모습이라 리뷰 관리 행 때 정한 대로 둔다 (사용자 지시 12-01). 값을 받기 전에도 행은 그리고 신규 문구만 나중에 붙는다 (행 높이는 같다)
// 이동: PT 상품 관리 → PT 상품관리(1:8856), 회원 만족도 → 회원 만족도 · 트레이너(1:8729), 이번달 PT 현황 → 이번달 PT · 결제·정산 현황(1:8810), 알림 설정 → 알림설정_트레이너(1:8605)
// 예약 변경/취소 설정 행(Figma 수정본 997:20536)은 화면 이동이 아니라 설정 바텀시트(997:20540)를 띄운다 (BookingPolicyMenuButton)
// 화면 모드 행은 Figma 에 없지만 사용자 지시(12-01)로 알림 설정 아래에 두고, 누르면 모드를 고르는 시트를 띄운다 (ThemeModeMenuButton)
// Figma 회원 만족도 행만 컴포넌트가 아니라 글자, 화살표가 0.34px 안쪽에 있다. 다른 행과 같은 자리(MenuRowContent)로 맞춘다
const menus = [
    {key: 'products', label: 'PT 상품 관리', href: '/trainer/mypage/products'},
    {key: 'booking-policy', label: '예약 변경 설정', href: null},
    {key: 'confirmations', label: '수업 확인 현황', href: '/trainer/mypage/confirmations'},
    {key: 'satisfaction', label: '회원 만족도', href: '/trainer/mypage/satisfaction'},
    {key: 'reviews', label: '리뷰 관리', href: '/trainer/mypage/reviews'},
    {key: 'settlement', label: '이번달 PT 현황', href: '/trainer/mypage/settlement'},
    {key: 'payments', label: '결제 내역', href: '/trainer/mypage/payments'},
    {key: 'notification', label: '알림 설정', href: '/trainer/mypage/notification-settings'},
];

const formatNewCount = (newCount) => (newCount === 0 ? undefined : `신규 ${newCount}`);

export default function TrainerMypageMenuList() {
    const {data: satisfaction} = useTrainerSatisfactionQuery();
    const {data: reviewSummary} = useTrainerReviewSummaryQuery();

    const getDetail = (menuKey) => {
        if (menuKey === 'satisfaction' && satisfaction !== undefined) return formatNewCount(satisfaction.new_count);
        if (menuKey === 'reviews' && reviewSummary !== undefined) return formatNewCount(reviewSummary.waiting_count);

        return undefined;
    };

    return (
        <nav className="mt-[10px] flex flex-col gap-[8px]">
            {menus.map(menu => (menu.href === null ? (
                <BookingPolicyMenuButton key={menu.key} label={menu.label}/>
            ) : (
                <Link key={menu.key} href={menu.href} className={menuRowClassName}>
                    <MenuRowContent label={menu.label} detail={getDetail(menu.key)}/>
                </Link>
            )))}
            <ThemeModeMenuButton/>
        </nav>
    );
}
