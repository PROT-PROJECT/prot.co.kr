'use client';

import Link from "next/link";
import CouponBoard from "@/components/owner/CouponBoard";
import CouponOperationBoard from "@/components/owner/CouponOperationBoard";
import PointMemberBoard from "@/components/owner/PointMemberBoard";
import UserCouponBoard from "@/components/owner/UserCouponBoard";
import useQueryForm from "@/hooks/useQueryForm";
import {controlClassName, defaultControlClassName, selectedControlClassName} from "@/components/owner/ownerClassNames";

// 앞의 두 탭이 시안(Figma 2017:36016)이다. 뒤의 두 탭은 시안에 없지만 있던 기능이라 남긴다 (예비 시안)
const tabs = [
    {key: '', label: '운영 설정', Board: CouponOperationBoard},
    {key: 'coupon-histories', label: '발급 및 사용 내역', Board: UserCouponBoard},
    {key: 'members', label: '회원별 포인트', Board: PointMemberBoard},
    {key: 'coupons', label: '교환 쿠폰 관리', Board: CouponBoard},
];

const getTabHref = tabKey => (tabKey === '' ? '/owner/points' : `/owner/points?tab=${tabKey}`);

export default function PointCouponTabs() {
    const {form} = useQueryForm({tab: ''});
    const selectedTab = tabs.find(tab => tab.key === form.tab) ?? tabs[0];
    const SelectedBoard = selectedTab.Board;

    return (
        <>
            <nav aria-label="포인트/쿠폰 메뉴" className="mt-[20px] flex flex-wrap gap-[8.017px]">
                {tabs.map(tab => {
                    const isSelected = tab.key === selectedTab.key;
                    return (
                        <Link
                            key={tab.label}
                            href={getTabHref(tab.key)}
                            aria-current={isSelected ? 'page' : undefined}
                            className={`${controlClassName} ${tab.key === 'coupon-histories' ? 'min-w-[136px]' : ''} ${isSelected ? selectedControlClassName : defaultControlClassName}`}
                        >
                            {tab.label}
                        </Link>
                    );
                })}
            </nav>

            <SelectedBoard className="mt-[24px]"/>
        </>
    );
}
