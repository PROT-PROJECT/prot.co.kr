'use client';

import Link from "next/link";
import MenuRowContent from "@/components/app/MenuRowContent";
import ThemeModeMenuButton from "@/components/app/ThemeModeMenuButton";
import BookingPolicyMenuButton from "@/components/trainer/BookingPolicyMenuButton";
import {menuRowClassName} from "@/components/app/commonClassNames";
import useTrainerReviewSummaryQuery from "@/hooks/useTrainerReviewSummaryQuery";
import useTrainerSatisfactionQuery from "@/hooks/useTrainerSatisfactionQuery";

const menus = [
    {key: 'products', label: 'PT 상품 관리', href: '/trainer/mypage/products'},
    {key: 'booking-policy', label: '예약 변경 설정', href: null},
    {key: 'satisfaction', label: '회원 만족도', href: '/trainer/mypage/satisfaction'},
    {key: 'reviews', label: '리뷰 관리', href: '/trainer/mypage/reviews'},
    {key: 'settlement', label: '이번달 PT 현황', href: '/trainer/mypage/settlement'},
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
