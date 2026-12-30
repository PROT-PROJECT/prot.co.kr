'use client';

import {useId} from "react";
import CenterModal from "@/components/app/CenterModal";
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
// 시안의 공제액 줄과 이의 상세(이의 내용과 수업 보기)는 서버에 없어 그리지 않았다. 마감할 수 없으면 blockedReason 을 보이고 마감 버튼을 끈다
// summary: SettlementBoard 가 모은 합계 (수업 건수, 금액), onConfirm: 마감하기 (닫는 것은 성공한 뒤 부르는 쪽이 한다)
const won = amount => `${amount.toLocaleString()}원`;

const sectionClassName = 'rounded-[18px] bg-[rgba(15,23,42,0.03)] px-[20px] py-[14px] dark:bg-[rgba(255,255,255,0.04)]';

const noop = () => {};

export default function SettlementCloseModal({isOpen, monthLabel, isClosed, summary, blockedReason = null, isPending, onConfirm, onClose}) {
    const titleId = useId();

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
                            <Row label="회원 확인 대기·이의 · 이번 마감에서 제외" value={`${summary.waitingCount}건`} isWarning={summary.waitingCount > 0}/>
                            <Row label="보류 · 이번 마감에서 제외" value={`${summary.heldCount}건`} isWarning={summary.heldCount > 0}/>
                        </dl>
                    </section>

                    <section aria-label="금액 확인" className={sectionClassName}>
                        <h3 className={`font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>금액 확인</h3>
                        <dl className="mt-[4px]">
                            <Row label="세전 정산액" value={won(summary.totalAmount)}/>
                            <Row label="보류·확인 대기" value={summary.heldAmount > 0 ? `-${won(summary.heldAmount)}` : won(0)}/>
                            {summary.confirmedAmount > 0 && <Row label="이미 확정" value={`-${won(summary.confirmedAmount)}`}/>}
                            <Row label={isClosed ? '추가로 확정할 금액' : '확정할 금액'} value={won(summary.readyAmount)} isEmphasized/>
                        </dl>
                    </section>

                    {blockedReason !== null && <p role="status" className={`break-keep font-semibold ${bodySmallClassName} ${brandTextClassName}`}>{blockedReason}</p>}
                    <p className={`break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>확정한 금액은 바꿀 수 없어요. 돈은 보내지 않아요.</p>
                </div>
            )}

            <div className={modalFooterClassName}>
                <button type="button" onClick={onClose} disabled={isPending} className={`${modalCancelButtonClassName} !w-auto px-[16px] disabled:cursor-default`}>돌아가기</button>
                <button type="button" onClick={onConfirm} disabled={isPending || blockedReason !== null} className={`${modalSaveButtonClassName} disabled:cursor-default disabled:opacity-40`}>{isClosed ? '추가 확정' : '마감하기'}</button>
            </div>
        </CenterModal>
    );
}

function Row({label, value, isWarning = false, isEmphasized = false}) {
    return (
        <div className={modalInfoRowClassName}>
            <dt className={`min-w-0 break-keep ${secondaryTextClassName}`}>{label}</dt>
            <dd className={`flex-none font-bold ${isWarning || isEmphasized ? brandTextClassName : primaryTextClassName}`}>{value}</dd>
        </div>
    );
}
