'use client';

import {useId} from "react";
import {useMutation} from "@tanstack/react-query";
import {billingDialogPrimaryClassName} from "@/components/owner/BillingDialog";
import {getLastUsedOn} from "@/components/owner/ownerBilling";
import ownerCenterExportApi from "@/lib/api/owner/ownerCenterExportApi";
import {SubscriptionStatus} from "@/enums/statuses";
import {PROT_EMAIL} from "@/lib/util/constants";
import {addDays, formatDate, formatMonthDayOrFullDate} from "@/lib/util/utils";
import {bodySmallClassName, borderColorClassName, brandTextClassName, primaryTextClassName, secondaryTextClassName, settingsCardClassName, settingsCardTitleClassName, tableHeaderLabelClassName} from "@/components/owner/ownerClassNames";

/*
 * 해지 예정이거나 이용이 끝난 지점의 자료 내려받기. 이용 종료일부터 30일까지 받을 수 있다 (기간은 서버가 확인한다)
 * Figma 대표 계정 / 지점 이관·자료실 (2186-49235)의 자료실(안내 카드 + 자료 표) 틀이고, 요금 결제 화면의 이용요금 카드 아래에 둔다
 * 시안과 다른 것: 서버는 지금 자료를 CSV 로 만들어 기준일 칸이 없고, 서명한 계약서 PDF 는 없다
 * 기간이 끝나면 구독 관리 / 자료 열람 만료의 값(이용 종료일, 자료 마감일, 고객센터 문의)을 보여준다
 */
export const AFTER_END_DAYS = 30;

// 종류, 파일 이름, 표의 자료 이름
const types = [
    ['members', '회원', '회원 명단'],
    ['tickets', '이용권', '이용권 내역'],
    ['attendance', '출석', '출석 내역'],
    ['payments', '결제', '결제·환불 내역'],
    ['lessons', '수업(정산)', '수업·정산 내역'],
];

// 자료, 형식, 파일
const columnsClassName = 'grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-[10px] px-[16px] text-center';

const save = (csv, fileName) => {
    const link = document.createElement('a');
    // XHR 이 글자로 읽을 때 BOM 을 지워서 다시 붙인다 (없으면 엑셀에서 한글이 깨진다)
    link.href = URL.createObjectURL(new Blob(['\uFEFF', csv.replace(/^\uFEFF/, '')], {type: 'text/csv;charset=utf-8'}));
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(link.href);
};

export default function CenterExportCard({subscription, className = ''}) {
    const titleId = useId();
    const download = useMutation({
        mutationFn: ([type]) => ownerCenterExportApi.download({type}).then(response => response.data),
        onSuccess: (csv, [, label]) => save(csv, `PROT_${label}.csv`),
    });

    const isEnded = subscription.status === SubscriptionStatus.ENDED;
    if (!isEnded && subscription.status !== SubscriptionStatus.CANCEL_RESERVED) return null;

    const endedOn = isEnded ? getLastUsedOn(subscription) : subscription.period_ended_on;
    if (!endedOn) return null;

    const deadline = addDays(endedOn, AFTER_END_DAYS);
    const isExpired = isEnded && formatDate(new Date()) > deadline;

    const lastUsed = formatMonthDayOrFullDate(endedOn);

    return (
        <div className={`flex flex-col gap-[20px] ${className}`}>
            <section aria-labelledby={titleId} className={`p-[24px] ${settingsCardClassName}`}>
                <h2 id={titleId} className={settingsCardTitleClassName}>
                    {isExpired ? '자료 열람 기간이 끝났어요' : `${formatMonthDayOrFullDate(deadline)}까지 내려받을 수 있어요`}
                </h2>
                <p className={`mt-[8px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                    {isExpired
                        ? '자료 열람 및 다운로드 기간이 끝났어요.'
                        : isEnded ? `마지막 이용일은 ${lastUsed}이에요. 이용 종료 후 30일 동안 조회와 내려받기만 할 수 있어요.` : `이용 종료일은 ${lastUsed}이에요. 종료한 뒤에도 30일 동안 받을 수 있어요.`}
                </p>
                {isExpired && (
                    <>
                        <dl className={`mt-[16px] ${bodySmallClassName}`}>
                            {[['이용 종료일', endedOn], ['자료 마감일', deadline]].map(([label, value]) => (
                                <div key={label} className="flex min-h-[36px] items-center justify-between gap-[16px]">
                                    <dt className={secondaryTextClassName}>{label}</dt>
                                    <dd className={`font-bold tabular-nums ${primaryTextClassName}`}>{formatDate(value, '.')}</dd>
                                </div>
                            ))}
                        </dl>
                        <a href={`mailto:${PROT_EMAIL}`} className={`mt-[14px] inline-flex ${billingDialogPrimaryClassName} !flex-none`}>고객센터 문의</a>
                    </>
                )}
                {isEnded && !isExpired && (
                    <p className={`mt-[16px] flex items-center gap-[12px] ${bodySmallClassName} ${secondaryTextClassName}`}>
                        <span className={`flex h-[26px] flex-none items-center rounded-[8px] bg-[var(--prot-color-brand-primary-alpha-8)] px-[10px] font-semibold ${brandTextClassName}`}>조회 전용</span>
                        이 지점의 대표 권한으로 접속 중
                    </p>
                )}
            </section>

            {!isExpired && (
                <section aria-labelledby={`${titleId}-files`} className={`p-[24px] ${settingsCardClassName}`}>
                    <h2 id={`${titleId}-files`} className={settingsCardTitleClassName}>센터 자료</h2>
                    <p className={`mt-[8px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>필요한 항목을 골라 보관하세요. 건강정보는 들어 있지 않아요.</p>
                    <div role="table" aria-label="센터 자료" className="mt-[16px]">
                        <div role="row" className={`${columnsClassName} h-[44px] rounded-[10px] bg-[rgba(15,23,42,0.03)] dark:bg-[rgba(255,255,255,0.04)]`}>
                            {['자료', '형식', '파일'].map(label => <span key={label} role="columnheader" className={tableHeaderLabelClassName}>{label}</span>)}
                        </div>
                        {types.map(type => (
                            <div key={type[0]} role="row" className={`${columnsClassName} min-h-[52px] border-b last:border-b-0 ${borderColorClassName} ${bodySmallClassName} ${primaryTextClassName}`}>
                                <span role="cell" className="font-bold">{type[2]}</span>
                                <span role="cell">CSV</span>
                                <span role="cell">
                                    <button type="button" aria-label={`${type[2]} 내려받기`} onClick={() => download.mutate(type)} disabled={download.isPending} className={`cursor-pointer px-[8px] py-[6px] font-semibold disabled:cursor-default disabled:opacity-50 ${brandTextClassName}`}>다운로드</button>
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
