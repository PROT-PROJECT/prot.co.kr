'use client';

import {useEffect} from "react";
import {usePathname, useRouter} from "next/navigation";
import {useQueryClient} from "@tanstack/react-query";
import {hasNoBilling} from "@/components/owner/ownerBilling";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import useOwnerCenterUsable from "@/hooks/useOwnerCenterUsable";
import {OWNER_BILLING_PATH, OWNER_DASHBOARD_PATH, OWNER_PAYMENT_REQUIRED_EVENT} from "@/lib/util/constants";

/*
 * 이용요금을 결제하지 않아 이용할 수 없는 센터의 대표를 요금 결제 화면으로 보낸다 (고객 답 12-14, 설계서 17 이용요금.md)
 * 지금 센터 정보(GET /api/owner/center)의 is_usable 이 0 이면 요금 결제 화면으로 옮기고, 옮기기 전까지 본문을 그리지 않는다
 *   화면을 열고 센터 정보를 처음 받는 동안에는 본문을 보이지 않게 그린다. 보이게 그리면 이용할 수 없는 센터에서 본문이 잠깐 보였다가 요금 결제 화면으로 바뀐다 (사용자 지시 12-15)
 *   그리지 않고 기다리면 본문의 요청이 센터 정보를 받은 뒤에야 나가서 이용할 수 있는 센터의 화면이 더 늦게 뜬다. 그래서 그려서 요청은 같이 보내고 보이지만 않게 한다
 *   visibility 로 숨기면 그동안 초점을 옮기지 못해서(주소로 연 문의 패널은 열릴 때 패널로 초점을 옮긴다) 본문 자리(main)를 투명하게 두고 누르지 못하게만 막는다
 *   투명도는 안쪽 요소가 바꿀 수 없어서 본문 안에 화면에 고정해 띄운 창(문의 패널)까지 같이 가려진다
 *   감싸는 요소를 더 두지 않고 본문 자리(main)에 바로 투명도를 주려고 main 을 이 부품이 그린다
 *   지점을 바꾸거나 추가해서 다시 받는 동안에는 바로 앞 지점의 결과대로 본문을 보인다 (useOwnerCenterUsable)
 *   이용할 수 없는 센터면 서버가 본문의 대표 API 를 거절하고, axiosInstance 가 그 거절을 알림 대신 이벤트(OWNER_PAYMENT_REQUIRED_EVENT)로 보낸다
 *   이용하던 중에 이용이 끝난 때(결제 실패, 해지 만료)도 이 이벤트로 알고 센터 정보를 다시 받는다
 * 결제할 이용요금이 없는 센터(결제 없이 이용)가 요금 결제 화면에 있으면 대시보드로 보낸다 (주소로 바로 연 때, 요금 결제 화면에서 다른 지점으로 바꾼 때)
 */
export default function OwnerUsageGuard({children}) {
    const router = useRouter();
    const pathname = usePathname();
    const queryClient = useQueryClient();
    const {data: center} = useOwnerCenterQuery();
    const isCenterUsable = useOwnerCenterUsable();
    const isBillingPage = pathname === OWNER_BILLING_PATH;
    // 계정 관리(탈퇴)와 고객센터는 이용이 끝난 센터에서도 연다
    const isAccountPage = pathname === '/owner/settings/account' || pathname === '/owner/settings/support';
    // 탈퇴를 막는 남은 일(월 정산 마감, 환불)을 하는 화면도 연다. 서버도 그 API 만 열어 둔다
    const isClosingPage = ['/owner/settlements', '/owner/settings/settlement', '/owner/payments'].includes(pathname);

    // 화면의 요청 여러 개가 한꺼번에 거절돼도 센터 정보는 한 번만 다시 받는다 (cancelRefetch: false)
    useEffect(() => {
        const refetchCenter = () => queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}, {cancelRefetch: false});

        window.addEventListener(OWNER_PAYMENT_REQUIRED_EVENT, refetchCenter);

        return () => window.removeEventListener(OWNER_PAYMENT_REQUIRED_EVENT, refetchCenter);
    }, [queryClient]);

    // 옮겨야 할 화면. 지금 화면에 있어도 되면 null
    let redirectPath = null;
    if (center !== undefined && center.is_usable === 0 && !isBillingPage && !isAccountPage && !isClosingPage) redirectPath = OWNER_BILLING_PATH;
    if (center !== undefined && isBillingPage && hasNoBilling(center.subscription)) redirectPath = OWNER_DASHBOARD_PATH;

    useEffect(() => {
        if (redirectPath !== null) router.replace(redirectPath);
    }, [redirectPath, router]);

    // 가릴 때와 보일 때 같은 main 이라서 센터 정보를 받아 보이게 할 때 본문을 다시 그리지 않는다
    return (
        <>
            {/* Figma 16 '불러오는 중' */}
            {isCenterUsable === null && (
                <div role="status" className="fixed top-1/2 left-1/2 z-10 w-[360px] max-w-[calc(100%-32px)] -translate-x-1/2 -translate-y-1/2 rounded-[20px] bg-[var(--prot-color-surface-default)] px-[24px] py-[32px] text-center shadow-[0px_8px_24px_rgba(15,23,42,0.08)] dark:bg-[var(--prot-dark-surface-default)]">
                    <span aria-hidden className="mx-auto mb-[16px] block h-[3px] w-[32px] animate-pulse rounded-full bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                    <p className="font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">센터 정보를 불러오고 있습니다</p>
                    <p className="mt-[6px] text-[length:var(--prot-bodysmall-fontsize)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">잠시만 기다려 주세요.</p>
                </div>
            )}
            <main className={isCenterUsable === null ? 'pointer-events-none min-w-0 flex-1 opacity-0' : 'min-w-0 flex-1'}>
                {redirectPath === null ? children : null}
            </main>
        </>
    );
}
