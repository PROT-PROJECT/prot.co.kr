'use client';

import Link from "next/link";
import OwnerWithdrawalCard from "@/components/owner/OwnerWithdrawalCard";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import useOwnerTermsPending, {ownerTermsPendingKey} from "@/hooks/useOwnerTermsPending";
import useConsentMutation from "@/hooks/useConsentMutation";
import consentRecordsApi from "@/lib/api/consentRecordsApi";
import {OWNER_BILLING_PATH, REVIEWED_POLICY_EFFECTIVE_DATE} from "@/lib/util/constants";
import {
    bodySmallClassName,
    borderColorClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardButtonClassName,
    settingsCardClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
} from "@/components/owner/ownerClassNames";

// 계정 관리 / 약관과 계약서 (Figma 2186-49236). 처리위탁 서명은 따로 있는 화면이라 넣지 않았다
// 지난 버전의 본문은 남기지 않아서, 지금 버전으로 동의한 기록에만 원문을 잇는다
const PUBLISHED_VERSION = '2027-01-06';

const rows = [
    {label: '지점 구독 관리', href: OWNER_BILLING_PATH},
    {label: '대표자 변경 · 이관 내역', href: '/owner/settings#center-transfer'},
    {label: '대표 계정 탈퇴', href: '#withdrawal'},
    {label: '대표 고객센터', href: '/owner/settings/support'},
];

const rowClassName = `flex min-h-[52px] items-center justify-between gap-[12px] border-b py-[8px] last:border-b-0 ${borderColorClassName} ${bodySmallClassName} ${primaryTextClassName}`;
const day = (dateTime) => dateTime.slice(0, 10).replaceAll('-', '.');

export default function OwnerAccount() {
    const queryClient = useQueryClient();
    const records = useQuery({queryKey: ['owner', 'consent-records'], queryFn: () => consentRecordsApi.ownerIndex().then(response => response.data.data), retry: false});
    const {data: pending = []} = useOwnerTermsPending();
    const reagree = useConsentMutation(consentRecordsApi.ownerReagree, () => Promise.all([
        queryClient.invalidateQueries({queryKey: ['owner', 'consent-records']}),
        queryClient.invalidateQueries({queryKey: ownerTermsPendingKey}),
    ]));
    // 서버가 최신순으로 주므로 첫 기록이 지금 상태다
    const agreed = records.data?.find(record => record.document === 'OWNER_TERMS');

    return (
        <>
        <div className="mt-[20px] grid grid-cols-2 items-start gap-[20px]">
            <section className={`p-[24px] ${settingsCardClassName}`}>
                <h2 className={settingsCardTitleClassName}>내 약관 및 동의</h2>
                <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>현재 적용 중인 문서와 시행 예정 문서예요.</p>
                <div className="mt-[16px]">
                    <div className={rowClassName}>
                        <span><b>파트너 서비스 이용약관</b>{agreed && <span className={`block ${secondaryTextClassName}`}>{day(agreed.agreed_at)} 동의</span>}</span>
                        <Link href="/owner/policy/terms" target="_blank" className={settingsCardButtonClassName}>{agreed?.version === PUBLISHED_VERSION ? '동의 당시 원문 보기' : '원문 보기'}</Link>
                    </div>
                    <div className={rowClassName}>
                        <span><b>개인정보 처리방침</b><span className={`block ${secondaryTextClassName}`}>{REVIEWED_POLICY_EFFECTIVE_DATE} 시행</span></span>
                        <Link href="/owner/policy/privacy" target="_blank" className={settingsCardButtonClassName}>원문 보기</Link>
                    </div>
                </div>
                {pending.map(item => (
                    <div key={item.document} className="mt-[16px] rounded-[14px] bg-[rgba(15,23,42,0.03)] px-[18px] py-[14px] dark:bg-[rgba(255,255,255,0.04)]">
                        <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{item.label}</p>
                        <p className={`mt-[4px] ${settingsCardDescriptionClassName}`}>{item.current_version.replaceAll('-', '.')} 시행</p>
                        <button type="button" disabled={reagree.isPending || item.current_version !== PUBLISHED_VERSION} onClick={() => reagree.mutate({documents: [item.document]})} className={`mt-[10px] ${settingsCardButtonClassName}`}>
                            내용을 확인했고 다시 동의해요
                        </button>
                    </div>
                ))}
            </section>

            <section className={`p-[24px] ${settingsCardClassName}`}>
                <h2 className={settingsCardTitleClassName}>계정 관리</h2>
                <div className="mt-[16px]">
                    {rows.map(row => (
                        <Link key={row.label} href={row.href} className={rowClassName}>
                            <b>{row.label}</b><span aria-hidden className={secondaryTextClassName}>›</span>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
        <OwnerWithdrawalCard/>
        </>
    );
}
