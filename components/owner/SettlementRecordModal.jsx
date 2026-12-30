'use client';

import {useId} from "react";
import CenterModal from "@/components/app/CenterModal";
import {formatDateTime} from "@/lib/util/utils";
import {
    dialogTitleClassName,
    modalDescriptionClassName,
    modalFooterClassName,
    modalInfoRowClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    primaryTextClassName,
    secondaryTextClassName,
} from "@/components/owner/ownerClassNames";

// Figma 22 / 정산 내역 (수업료 산정 내역). 이용권, 결제 시 회당 단가, 수업별 적용 비율은 서버에 없어 - 로 둔다
export default function SettlementRecordModal({lesson, status, onClose}) {
    const titleId = useId();
    const rows = lesson === null ? [] : [
        ['수업 일시', formatDateTime(lesson.started_at, '.')],
        ['회원', `${lesson.member_name} 회원`],
        ['수업한 트레이너', lesson.trainer_name],
        ['이용권', '-'],
        ['결제 시 회당 단가', '-'],
        ['수업별 적용 비율', '-'],
        ['반영 수업료', `${lesson.fee.toLocaleString()}원`],
    ];

    return (
        <CenterModal isOpen={lesson !== null} onClose={onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={modalPanelClassName}>
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>수업료 산정 내역</h2>
                <p className={modalDescriptionClassName}>{status}</p>
            </div>
            <dl className="pt-[8px] pr-[23.81px] pl-[24.02px]">
                {rows.map(([label, value]) => (
                    <div key={label} className={modalInfoRowClassName}>
                        <dt className={secondaryTextClassName}>{label}</dt>
                        <dd className={`font-bold ${primaryTextClassName}`}>{value}</dd>
                    </div>
                ))}
            </dl>
            <div className={modalFooterClassName}>
                <button type="button" onClick={onClose} className={modalSaveButtonClassName}>확인</button>
            </div>
        </CenterModal>
    );
}
