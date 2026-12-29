'use client';

import {useId} from "react";
import {useMutation} from "@tanstack/react-query";
import {getLastUsedOn} from "@/components/owner/ownerBilling";
import ownerCenterExportApi from "@/lib/api/owner/ownerCenterExportApi";
import {SubscriptionStatus} from "@/enums/statuses";
import {addDays, formatDate, formatMonthDayOrFullDate} from "@/lib/util/utils";
import {bodySmallClassName, borderColorClassName, primaryTextClassName, secondaryTextClassName, settingsCardClassName, settingsCardTitleClassName, surfaceClassName} from "@/components/owner/ownerClassNames";

/*
 * 해지 예정이거나 이용이 끝난 지점의 자료 내려받기. 이용 종료일부터 30일까지 받을 수 있다 (기간은 서버가 확인한다)
 * Figma 에 시안이 없는 예비 화면이다. 요금 결제 화면의 이용요금 카드 아래에 둔다
 */
const AFTER_END_DAYS = 30;

const types = [
    ['members', '회원'],
    ['tickets', '이용권'],
    ['attendance', '출석'],
    ['payments', '결제'],
    ['lessons', '수업(정산)'],
];

const buttonClassName = `flex h-[40px] flex-none cursor-pointer items-center justify-center rounded-[10px] border px-[16px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-50 ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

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

    return (
        <section aria-labelledby={titleId} className={`p-[24px] ${settingsCardClassName} ${className}`}>
            <h2 id={titleId} className={settingsCardTitleClassName}>지점 자료 내려받기</h2>
            <p className={`mt-[12px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                {isExpired
                    ? '이용 종료일부터 30일이 지나 자료를 받을 수 없어요.'
                    : `${formatMonthDayOrFullDate(deadline)}까지 이 지점의 자료를 CSV 파일로 받을 수 있어요. 건강정보는 들어 있지 않아요.`}
            </p>
            {!isExpired && (
                <div className="mt-[16px] flex flex-wrap gap-[8px]">
                    {types.map(type => (
                        <button key={type[0]} type="button" onClick={() => download.mutate(type)} disabled={download.isPending} className={buttonClassName}>{type[1]}</button>
                    ))}
                </div>
            )}
        </section>
    );
}
