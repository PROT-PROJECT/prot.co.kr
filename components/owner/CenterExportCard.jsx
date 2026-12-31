'use client';

import {useId, useState} from "react";
import {useMutation} from "@tanstack/react-query";
import {billingDialogPrimaryClassName} from "@/components/owner/BillingDialog";
import {getLastUsedOn} from "@/components/owner/ownerBilling";
import ownerCenterExportApi from "@/lib/api/owner/ownerCenterExportApi";
import {showAlert} from "@/lib/util/dialog";
import parseCsv from "@/lib/util/parseCsv";
import {SubscriptionStatus} from "@/enums/statuses";
import {PROT_EMAIL} from "@/lib/util/constants";
import {addDays, formatDate, formatMonthDayOrFullDate} from "@/lib/util/utils";
import {bodySmallClassName, borderColorClassName, brandTextClassName, modalFieldLabelClassName, modalInputClassName, primaryTextClassName, secondaryTextClassName, settingsCardClassName, settingsCardTitleClassName, tableHeaderLabelClassName} from "@/components/owner/ownerClassNames";

/*
 * 해지 예정이거나 이용이 끝난 지점의 자료 내려받기. 이용 종료일부터 30일까지 받을 수 있다 (기간은 서버가 확인한다)
 * Figma 대표 계정 / 지점 이관·자료실 (2186-49235)의 자료실(안내 카드 + 자료 표) 틀이고, 요금 결제 화면의 이용요금 카드 아래에 둔다
 * 시안과 다른 것: 서버는 지금 자료를 CSV 로 만들어 기준일 칸이 없고, 서명한 계약서 PDF 는 없다
 * 파일 칸의 '조회'는 받은 CSV 를 이 화면에 표로 보여 준다. 이용이 끝난 지점은 비밀번호를 다시 입력해야 조회하고 내려받는다. 조회 표와 비밀번호 칸은 시안에 없는 예비 시안이다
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
    ['contracts', 'PROT이용계약', 'PROT 이용 계약'],
    ['settlements', '마감정산', '마감한 정산'],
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

// 조회 표가 한 번에 보여 주는 줄 수
const viewPageSize = 100;

export default function CenterExportCard({subscription, className = ''}) {
    const titleId = useId();
    const passwordId = useId();
    const [password, setPassword] = useState('');
    // 조회 중인 자료 {title, header, rows}
    const [view, setView] = useState(null);
    const [visibleCount, setVisibleCount] = useState(viewPageSize);
    // 거절(403)을 공통 처리에 맡기면 '접근할 수 없어요, 대시보드로' 창이 뜬다. 비밀번호가 틀렸을 때 이 화면에 남도록 직접 알린다
    const fetchCsv = ([type]) => ownerCenterExportApi.download({type}, password, {skipAlert: true}).then(response => response.data);
    const alertFailure = error => showAlert({title: error.response?.data?.message ?? '자료를 불러오지 못했어요'});
    const download = useMutation({
        mutationFn: fetchCsv,
        onSuccess: (csv, [, label]) => save(csv, `PROT_${label}.csv`),
        onError: alertFailure,
    });
    const show = useMutation({
        mutationFn: fetchCsv,
        onSuccess: (csv, [, , title]) => {
            const [header, ...rows] = parseCsv(csv);
            setView({title, header, rows});
            setVisibleCount(viewPageSize);
        },
        onError: alertFailure,
    });

    const isEnded = subscription.status === SubscriptionStatus.ENDED;
    if (!isEnded && subscription.status !== SubscriptionStatus.CANCEL_RESERVED) return null;

    const endedOn = isEnded ? getLastUsedOn(subscription) : subscription.period_ended_on;
    if (!endedOn) return null;

    const deadline = addDays(endedOn, AFTER_END_DAYS);
    const isExpired = isEnded && formatDate(new Date()) > deadline;

    const lastUsed = formatMonthDayOrFullDate(endedOn);
    // 해지 예약이어도 결제한 기간이 지났으면 서버가 끝난 지점으로 본다
    const needsPassword = isEnded || endedOn < formatDate(new Date());
    const isLocked = needsPassword && password === '';
    const isBusy = download.isPending || show.isPending;
    const actionClassName = `cursor-pointer px-[8px] py-[6px] font-semibold disabled:cursor-default disabled:opacity-50 ${brandTextClassName}`;

    return (
        <div className={`flex flex-col gap-[20px] ${className}`}>
            <section aria-labelledby={titleId} className={`p-[24px] ${settingsCardClassName}`}>
                <h2 id={titleId} className={settingsCardTitleClassName}>
                    {isExpired ? '자료 열람 기간이 끝났어요' : `${formatMonthDayOrFullDate(deadline)}까지 내려받을 수 있어요`}
                </h2>
                <p className={`mt-[8px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                    {isExpired
                        ? '자료 열람 및 다운로드 기간이 끝났어요.'
                        : isEnded ? `마지막 이용일은 ${lastUsed}이에요. 이용 종료 후 30일 동안 자료를 조회하고 내려받을 수 있어요.` : `이용 종료일은 ${lastUsed}이에요. 종료한 뒤에도 30일 동안 받을 수 있어요.`}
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
            </section>

            {!isExpired && (
                <section aria-labelledby={`${titleId}-files`} className={`p-[24px] ${settingsCardClassName}`}>
                    <h2 id={`${titleId}-files`} className={settingsCardTitleClassName}>센터 자료</h2>
                    <p className={`mt-[8px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>필요한 항목을 골라 보관하세요. 건강정보는 들어 있지 않아요.</p>
                    {needsPassword && (
                        <div className="mt-[16px] max-w-[320px]">
                            <label htmlFor={passwordId} className={modalFieldLabelClassName}>비밀번호 다시 확인</label>
                            <input id={passwordId} type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} className={`px-[14px] ${modalInputClassName}`}/>
                        </div>
                    )}
                    <div role="table" aria-label="센터 자료" className="mt-[16px]">
                        <div role="row" className={`${columnsClassName} h-[44px] rounded-[10px] bg-[rgba(15,23,42,0.03)] dark:bg-[rgba(255,255,255,0.04)]`}>
                            {['자료', '형식', '파일'].map(label => <span key={label} role="columnheader" className={tableHeaderLabelClassName}>{label}</span>)}
                        </div>
                        {types.map(type => (
                            <div key={type[0]} role="row" className={`${columnsClassName} min-h-[52px] border-b last:border-b-0 ${borderColorClassName} ${bodySmallClassName} ${primaryTextClassName}`}>
                                <span role="cell" className="font-bold">{type[2]}</span>
                                <span role="cell">CSV</span>
                                <span role="cell">
                                    <button type="button" aria-label={`${type[2]} 조회`} onClick={() => show.mutate(type)} disabled={isLocked || isBusy} className={actionClassName}>조회</button>
                                    <button type="button" aria-label={`${type[2]} 내려받기`} onClick={() => download.mutate(type)} disabled={isLocked || isBusy} className={actionClassName}>다운로드</button>
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {!isExpired && view !== null && (
                <section aria-label={`${view.title} 조회`} className={`p-[24px] ${settingsCardClassName}`}>
                    <div className="flex items-center justify-between gap-[16px]">
                        <h2 className={settingsCardTitleClassName}>{view.title} <span className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{view.rows.length.toLocaleString()}건</span></h2>
                        <button type="button" onClick={() => setView(null)} className={actionClassName}>닫기</button>
                    </div>
                    <div className="mt-[16px] max-h-[480px] overflow-auto">
                        <table className={`w-full border-collapse text-left whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`}>
                            <thead>
                                <tr>{view.header.map(label => <th key={label} scope="col" className={`border-b px-[10px] py-[8px] ${borderColorClassName} ${tableHeaderLabelClassName}`}>{label}</th>)}</tr>
                            </thead>
                            <tbody>
                                {view.rows.slice(0, visibleCount).map((row, index) => (
                                    <tr key={index}>{row.map((cell, column) => <td key={column} className={`border-b px-[10px] py-[8px] ${borderColorClassName}`}>{cell}</td>)}</tr>
                                ))}
                            </tbody>
                        </table>
                        {view.rows.length === 0 && <p className={`py-[16px] ${bodySmallClassName} ${secondaryTextClassName}`}>자료가 없어요.</p>}
                        {view.rows.length > visibleCount && <button type="button" onClick={() => setVisibleCount(count => count + viewPageSize)} className={`mt-[8px] ${actionClassName}`}>더 보기</button>}
                    </div>
                </section>
            )}
        </div>
    );
}
