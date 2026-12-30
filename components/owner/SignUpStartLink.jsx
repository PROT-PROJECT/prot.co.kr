'use client';

import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {authButtonLabelClassName} from "@/components/owner/authClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {OWNER_BILLING_PATH, OWNER_DASHBOARD_PATH} from "@/lib/util/constants";

// 대표 웹 코드 발급 완료(1:14519)의 [대시보드로 이동]. PROT / Controls (Kind=Continue). Figma 31:76954 → 대시보드(1:88)
// 이용요금을 결제해야 이용할 수 있는 센터는 대시보드를 열 수 없어 요금 결제 화면으로 간다 (고객 답 12-14, OwnerUsageGuard). 센터는 SignUpCompleteSummary 와 같은 쿼리다
//   센터를 받는 동안에는 버튼 자리에 스켈레톤을 둔다. 받기 전에 그리면 요금 결제로 가는 센터에서 [대시보드로 이동] 이 잠깐 보였다가 바뀐다 (사용자 지시 12-15)
// 가입 흐름을 끝내는 이동이라 기록을 바꿔 뒤로가기로 가입 화면에 돌아오지 않게 한다
export default function SignUpStartLink() {
    // isPending: 센터를 아직 받지 못함 (받는 중이거나 인터넷이 끊겨 받기를 미룸)
    const {data: center, isPending} = useOwnerCenterQuery();

    // 버튼과 같은 높이, 모서리 (폭은 버튼처럼 칸을 채운다)
    if (isPending) return <div aria-busy="true"><Skeleton className="h-[48px] rounded-[10px]"/></div>;

    // 받지 못했으면 대시보드로 간다. 이용할 수 없는 센터면 대시보드가 요금 결제 화면으로 옮긴다 (OwnerUsageGuard)
    const isUnusable = center !== undefined && center.is_usable === 0;

    return (
        <Link href={isUnusable ? OWNER_BILLING_PATH : OWNER_DASHBOARD_PATH} replace className={`flex h-[48px] min-w-0 items-center justify-center gap-[12px] rounded-[10px] bg-[var(--prot-color-brand-primary)] px-[16px] font-bold ${authButtonLabelClassName} text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_4px_6px_rgba(106,106,106,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`}>
            {isUnusable ? '요금 결제로 이동' : '대시보드로 이동'}
            <ThemeImg className="size-[14px] flex-none" src="/images/owner-auth/icon_arrow.svg" darkSrc="/images/owner-auth/icon_arrow_dark.svg" width={14} height={14} alt=""/>
        </Link>
    );
}
