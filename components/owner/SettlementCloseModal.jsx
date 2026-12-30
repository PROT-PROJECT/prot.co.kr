'use client';

import {useId} from "react";
import CenterModal from "@/components/app/CenterModal";
import {formatMonthDay, formatTime} from "@/lib/util/utils";
import {
    bodySmallClassName,
    brandTextClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFooterClassName,
    modalInfoRowClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    primaryTextClassName,
    secondaryTextClassName,
} from "@/components/owner/ownerClassNames";

// 월 정산 마감 확인창. Figma 월 정산 / 미해결 이의 보류 (2186-54100)의 "5월 정산 마감" 틀이다
// 정산표 미확인(마감에 포함)과 수강 확인 대기(금액만 보류), 미해결 이의를 줄로 나눈다. 시안의 공제액 줄은 서버에 없어 그리지 않았다
// 마감할 수 없으면 blockedReason 을 보이고 마감 버튼을 끈다
// summary: SettlementBoard 가 모은 합계 (수업 건수, 금액), onConfirm: 마감하기 (닫는 것은 성공한 뒤 부르는 쪽이 한다)
const won = amount => `${amount.toLocaleString()}원`;

// 금액을 주지 않는 서버에서는 건수만 보인다
const countAndAmount = (count, amount) => (amount === null ? `${count}건` : `${count}건 · ${won(amount)}`);

const sectionClassName = 'rounded-[18px] bg-[rgba(15,23,42,0.03)] px-[20px] py-[14px] dark:bg-[rgba(255,255,255,0.04)]';

const noop = () => {};

export default function SettlementCloseModal({isOpen, monthLabel, isClosed, summary, blockedReason = null, isPending, onConfirm, onShowDisputes, onClose}) {
    const titleId = useId();
    const hasOtherHold = summary !== null && (summary.pending.count > 0 || summary.ownerHold.count > 0);
    const hasDispute = summary !== null && summary.disputes.length > 0;
    const confirmLabel = isClosed ? '추가 확정' : hasOtherHold ? '보류 건 제외하고 마감' : hasDispute ? '이의 보류 건 제외하고 마감' : '마감하기';

    return (
        <CenterModal isOpen={isOpen} onClose={isPending ? noop : onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={modalPanelClassName}>
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>{monthLabel} 정산 {isClosed ? '추가 확정' : '마감'}</h2>
                <p className={modalDescriptionClassName}>트레이너 {summary?.trainerCount ?? 0}명</p>
            </div>

            {summary !== null && (
                <div className="flex flex-col gap-[12px] px-[24px] pt-[18px]">
                    <section aria-label="마감 범위" className={sectionClassName}>
                        <h3 className={`font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>마감 범위</h3>
                        <dl className="mt-[4px]">
                            <Row label="마감 대상" value={`수업 ${summary.readyCount}건`}/>
                            {summary.confirmedSheetCount !== null && (
                                <>
                                    <Row label="정산표 확인 완료" value={`${summary.confirmedSheetCount}명`}/>
                                    <Row label="정산표 미확인 · 마감 포함" description={summary.unconfirmedNames.join(', ')} value={`${summary.unconfirmedNames.length}명`}/>
                                </>
                            )}
                            <Row label="수강 확인 대기 · 해당 금액만 보류" value={countAndAmount(summary.pending.count, summary.pending.amount)} isWarning={summary.pending.count > 0}/>
                            <Row label="미해결 이의 · 해당 수업만 보류" value={countAndAmount(summary.disputes.length, summary.disputedAmount)} isWarning={hasDispute}/>
                            {summary.ownerHold.count > 0 && <Row label="대표 보류 · 해당 수업만 보류" value={countAndAmount(summary.ownerHold.count, summary.ownerHold.amount)} isWarning/>}
                        </dl>
                    </section>

                    {hasDispute && (
                        <section aria-label="미해결 이의" className={sectionClassName}>
                            <ul className="flex flex-col gap-[10px]">
                                {summary.disputes.map(lesson => (
                                    <li key={lesson.id} className={bodySmallClassName}>
                                        <p className={`font-extrabold ${primaryTextClassName}`}>{lesson.trainer_name} · {formatMonthDay(lesson.started_at)} {formatTime(lesson.started_at)}</p>
                                        <p className={`wrap-anywhere ${secondaryTextClassName}`}>{lesson.isObjected ? `트레이너 이의 · ${lesson.hold_reason}` : `${lesson.member_name} 회원의 수강 여부 확인 중`}</p>
                                        <p className={`font-bold ${brandTextClassName}`}>{won(lesson.fee)} 보류</p>
                                    </li>
                                ))}
                            </ul>
                            <button type="button" disabled={isPending} onClick={onShowDisputes} className={`mt-[10px] cursor-pointer font-bold underline ${bodySmallClassName} ${primaryTextClassName}`}>이의 상세 보기</button>
                        </section>
                    )}

                    <section aria-label="지급액 확인" className={sectionClassName}>
                        <h3 className={`font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>지급액 확인</h3>
                        <dl className="mt-[4px]">
                            <Row label="세전 정산액" value={won(summary.totalAmount)}/>
                            <Row label="보류액" value={summary.heldAmount > 0 ? `-${won(summary.heldAmount)}` : won(0)}/>
                            {summary.confirmedAmount > 0 && <Row label="이미 확정" value={`-${won(summary.confirmedAmount)}`}/>}
                            <Row label={isClosed ? '추가 확정 예정 지급액' : '확정 예정 지급액'} value={won(summary.readyAmount)} isEmphasized/>
                        </dl>
                    </section>

                    {blockedReason !== null && <p role="status" className={`break-keep font-semibold ${bodySmallClassName} ${brandTextClassName}`}>{blockedReason}</p>}
                    <p className={`break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>확정한 금액은 바꿀 수 없어요. 돈은 보내지 않아요.</p>
                </div>
            )}

            <div className={modalFooterClassName}>
                <button type="button" onClick={onClose} disabled={isPending} className={`${modalCancelButtonClassName} !w-auto px-[16px] disabled:cursor-default`}>돌아가기</button>
                <button type="button" onClick={onConfirm} disabled={isPending || blockedReason !== null} className={`${modalSaveButtonClassName} !w-auto px-[16px] disabled:cursor-default disabled:opacity-40`}>{confirmLabel}</button>
            </div>
        </CenterModal>
    );
}

function Row({label, value, description = '', isWarning = false, isEmphasized = false}) {
    return (
        <div className={modalInfoRowClassName}>
            <dt className={`min-w-0 break-keep ${secondaryTextClassName}`}>
                {label}
                {description !== '' && <span className="block wrap-anywhere">{description}</span>}
            </dt>
            <dd className={`flex-none font-bold ${isWarning || isEmphasized ? brandTextClassName : primaryTextClassName}`}>{value}</dd>
        </div>
    );
}
