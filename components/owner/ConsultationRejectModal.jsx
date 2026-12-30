'use client';

import {useId, useState} from "react";
import CenterModal from "@/components/app/CenterModal";
import {
    bodySmallClassName,
    dialogTitleClassName,
    labelSmallClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalPanelClassName,
    modalTitleBarClassName,
    placeholderClassName,
    secondaryTextClassName,
    textareaClassName,
} from "@/components/owner/ownerClassNames";

// 상담 반려 사유 입력 모달. 상담 신청 확인 패널(ConsultationDetailPanel)의 반려하기로 패널 위에 띄운다 (Figma 메모 "상담 반려 사유 입력_A9")
// 모양은 회원권 추가 모달(SettingsMembershipModal)의 틀, 제목 줄, 칸 이름, 버튼 띠를 그대로 쓴다 (ownerClassNames 의 modal 클래스). 딤, 전환도 같다 (검정 45%, 딤을 눌러도 닫히지 않음)
//   제목 줄 아래 글자 자리에 안내 문구를 둔다. 회원 이름이 길면 줄을 바꾸고(대표 웹 틀의 break-keep, wrap-anywhere) 제목 줄이 같이 늘어난다
//   사유 칸은 헬스장 정보 소개 칸(SettingsGymInfoForm)과 같은 여러 줄 칸(textareaClassName)에 안내 문구 색을 더한다. 높이를 고정하고 넘치면 칸 안에서 스크롤한다
//   글자 수는 트레이너앱 프로필 소개(ProfileIntroFields)처럼 칸 이름 줄 오른쪽에 둔다
// 반려하기는 사유를 쓰기 전(공백만 쓴 경우 포함)에는 누를 수 없다. 누를 수 없는 모습은 트레이너앱 PT 상품 모달 저장 버튼의 Disabled 모습과 같다
// 취소는 이 모달만 닫고, 반려하기는 쓰는 쪽이 이 모달과 패널을 함께 닫는다
// 모달은 늘 그려져 있어서 다시 열면 사유를 비운다

const reasonMaxLength = 200;

// userName: 상담을 신청한 회원 이름, isOpen: 열림, onClose: 취소 (이 모달만 닫기)
// onReject: 반려하기 (쓴 사유를 넘긴다. 쓰는 쪽이 반려 요청을 보내고 이 모달과 패널을 함께 닫는다), isPending: 반려 요청 중 (두 버튼을 막는다)
// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
export default function ConsultationRejectModal({userName, isOpen, isPending, onClose, onReject}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const reasonId = `${fieldId}-reason`;
    const [reason, setReason] = useState('');
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) setReason('');
    }
    const canReject = reason.trim() !== '';

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={isPending ? undefined : onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            {/* 회원권 모달 제목 줄(77.324px). 안내 문구가 줄을 바꾸면 늘어나도록 높이 대신 아래 여백을 둔다 */}
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>상담이 어려운 이유를 알려 주세요</h2>
                <p className={modalDescriptionClassName}>입력한 사유가 {userName} 회원에게 전달됩니다.</p>
            </div>

            <div className="pr-[23.81px] pl-[24.02px]">
                <div className="mt-[19.006px] flex items-start justify-between gap-[12px]">
                    <label htmlFor={reasonId} className={modalFieldLabelClassName}>반려 사유</label>
                    <span className={`flex-none font-medium whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{`${reason.length} / ${reasonMaxLength}`}</span>
                </div>
                <textarea
                    id={reasonId}
                    value={reason}
                    maxLength={reasonMaxLength}
                    onChange={event => setReason(event.target.value)}
                    placeholder="반려 사유를 입력하세요"
                    className={`mt-[4.29px] ${textareaClassName} ${placeholderClassName}`}
                />
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={onClose} disabled={isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    취소
                </button>
                {/* PROT / Controls (Kind=Save). 반려 동작이라 체크 아이콘은 넣지 않는다. 다크 시안은 그림자가 없다 */}
                {/* 체크 아이콘이 없어 아이콘 간격과 아이콘 밝기 클래스를 뺀 값이라 modalSaveButtonClassName 과 달라서 여기 둔다 */}
                <button
                    type="button"
                    disabled={!canReject || isPending}
                    onClick={() => onReject(reason.trim())}
                    className={`flex h-[40.018px] flex-none cursor-pointer items-center justify-center rounded-[17.168px] bg-[var(--prot-color-brand-primary)] px-[14px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] disabled:cursor-default disabled:bg-[var(--prot-color-supporting-e6e8ec)] disabled:text-[#7a7a7a] disabled:drop-shadow-none dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none dark:disabled:bg-[#333] dark:disabled:text-[#999]`}
                >
                    반려하기
                </button>
            </div>
        </CenterModal>
    );
}
