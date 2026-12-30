'use client';

import {useState} from "react";
import Link from "next/link";
import Skeleton from "@/components/app/Skeleton";
import TitledBottomSheet from "@/components/trainer/TitledBottomSheet";
import {cardClassName} from "@/components/trainer/trainerClassNames";
import {recordCardClassName, recordPrimaryButtonClassName} from "@/components/trainer/LessonRecordParts";
import useAuth from "@/hooks/useAuth";
import useTrainerSettlementQuery from "@/hooks/useTrainerSettlementQuery";
import {formatNumber} from "@/lib/util/utils";

/*
 * 트레이너앱 내 PT 정산 이번 달 (Figma 1:8810, 수업료 계산 기준 시트 1876:29465)
 * 서버(GET /api/trainer/settlement)는 이번달 PT 수(lesson_count), 결제 건수(payment_count), 수업료 합계(settlement_amount: 차감한 수업의 회당 단가 x 지급률)만 준다.
 * 수업 매출, 기본급, 판매수당, 예상 지급액, 수업별 내역, 지난달 마감 내역은 서버에 없어 '-' 로 두거나 버튼을 막는다
 * 정산 확인 및 이의제기는 지난달 정산표(/trainer/mypage/settlement/sheet)로 간다
 */

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const brandTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]';
const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const Amount = ({value}) => (value === null ? '-원' : `${formatNumber(value)}원`);

export default function TrainerSettlement() {
    const {data: settlement, isLoading, isError} = useTrainerSettlementQuery();
    const {user: me} = useAuth('trainer');
    const [isRuleOpen, setIsRuleOpen] = useState(false);
    const now = new Date();
    const monthLabel = `${now.getFullYear()}년 ${now.getMonth() + 1}월`;
    const lastMonth = now.getMonth() === 0 ? 12 : now.getMonth();

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    if (isError) return null;
    if (isLoading) return <Skeleton className="mt-[19px] h-[420px] rounded-[18px]"/>;

    const summary = [
        ['이번 달 PT', formatNumber(settlement.lesson_count), '회'],
        ['수업 매출', '-', '원'],
        ['예상 지급액', '-', '원'],
    ];
    const rows = [['기본급', null], ['수업료', settlement.settlement_amount], ['판매수당', null]];

    return (
        <>
            <ul className="mt-[19px] grid grid-cols-3 gap-[10px]">
                {summary.map(([label, value, unit]) => (
                    <li key={label} className={`${cardClassName} flex min-h-[91px] min-w-0 flex-col px-[13px] pt-[10px] pb-[8px]`}>
                        <span className={`${bodySmallClassName} ${secondaryTextClassName}`}>{label}</span>
                        <span className={`mt-[4px] wrap-anywhere font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{value}</span>
                        <span className={`${captionClassName} ${secondaryTextClassName}`}>{unit}</span>
                    </li>
                ))}
            </ul>

            <dl className={`${cardClassName} mt-[12px] flex flex-col gap-[9px] p-[16px] ${bodySmallClassName}`}>
                <div className="flex justify-between gap-[12px]">
                    <dt className={secondaryTextClassName}>{monthLabel}</dt>
                    <dd className={`font-bold ${primaryTextClassName}`}>마감 전</dd>
                </div>
                {rows.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-[12px]">
                        <dt className={secondaryTextClassName}>{label}</dt>
                        <dd className={`font-bold ${primaryTextClassName}`}><Amount value={value}/></dd>
                    </div>
                ))}
                <div className="flex items-center justify-between gap-[12px] border-t border-[var(--prot-color-border-default)] pt-[9px] dark:border-[var(--prot-dark-border-default)]">
                    <dt className={secondaryTextClassName}>예상 지급액</dt>
                    <dd className={`font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${brandTextClassName}`}>-원</dd>
                </div>
                <p className={`${captionClassName} ${secondaryTextClassName}`}>{`결제 ${formatNumber(settlement.payment_count)}건 · 수업일 기준`}</p>
            </dl>

            <div className="mt-[20px] flex items-center justify-between gap-[12px] px-[7px]">
                <Link href="/trainer/mypage/settlement/sheet" className={`relative font-bold touch-target ${bodySmallClassName} ${brandTextClassName}`}>정산 확인 및 이의제기 ›</Link>
                <button type="button" disabled className={`disabled:opacity-40 ${bodySmallClassName} ${secondaryTextClassName}`}>{`${lastMonth}월 마감 내역 보기`}</button>
            </div>

            <div className="mt-[20px] flex items-center justify-between gap-[12px] px-[4px]">
                <h2 className={`font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>수업별 정산</h2>
                <button type="button" aria-haspopup="dialog" onClick={() => setIsRuleOpen(true)} className={`relative cursor-pointer touch-target ${bodySmallClassName} ${secondaryTextClassName}`}>계산 기준</button>
            </div>
            <p className={`${cardClassName} mt-[12px] p-[16px] text-center ${bodySmallClassName} ${secondaryTextClassName}`}>수업별 내역은 아직 볼 수 없어요</p>

            <Link href="/trainer/mypage/confirmations" className={`mt-[10px] ${recordPrimaryButtonClassName}`}>수업 확인 현황</Link>

            <TitledBottomSheet isOpen={isRuleOpen} onClose={() => setIsRuleOpen(false)} title="수업료 계산 기준" description={`${monthLabel}${me?.name ? ` · ${me.name} 트레이너` : ''}`}>
                <div className="flex flex-col gap-[10px] px-[22px] pt-[19px]">
                    <div className={`flex flex-col gap-[8px] ${recordCardClassName} ${bodySmallClassName}`}>
                        <div className="flex justify-between gap-[12px]">
                            <span className={secondaryTextClassName}>차감한 수업의 수업료</span>
                            <span className={`font-extrabold ${primaryTextClassName}`}><Amount value={settlement.settlement_amount}/></span>
                        </div>
                        <p className={secondaryTextClassName}>회당 판매 단가 × 지급률</p>
                    </div>
                    <p className={`whitespace-pre-line ${bodySmallClassName} ${secondaryTextClassName}`}>{'정상 수강·기한 후 취소·노쇼 모두 1회 차감 시\n정상 수업료 100%를 받아요. 미차감은 0원이에요.'}</p>
                </div>
                <div className="flex px-[22px] pt-[16px] pb-[22px]">
                    <button type="button" onClick={() => setIsRuleOpen(false)} className={recordPrimaryButtonClassName}>확인</button>
                </div>
            </TitledBottomSheet>
        </>
    );
}
