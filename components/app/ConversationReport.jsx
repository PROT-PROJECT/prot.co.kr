'use client';

import {useEffect, useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import ContentPolicy, {CONTENT_POLICY_TITLE} from "@/components/app/ContentPolicy";
import PolicyOverlay from "@/components/app/PolicyOverlay";
import ReasonRadioGroup from "@/components/app/ReasonRadioGroup";
import SheetHandle from "@/components/app/SheetHandle";
import {disabledPrimaryButtonClassName, labelClassName, policyLinkButtonClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import {FormatConversationReportReason, getReportReceivedText} from "@/enums/types";
import {showAlert} from "@/lib/util/dialog";

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 시트 모양은 트레이너앱 바텀시트 틀(TitledBottomSheet)과 같다. 화면이 낮으면 시트 안에서 스크롤한다
const panelClassName = 'flex flex-col rounded-tl-[33.136px] rounded-tr-[33.136px] bg-[var(--prot-color-surface-default)] pt-[34px] pb-[calc(24px+env(safe-area-inset-bottom))] drop-shadow-[0px_16.568px_27.614px_rgba(23,23,23,0.16)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

// 머리줄의 신고 버튼. 시트(ConversationReportSheet)는 머리줄(sticky, z-10) 안에 두면 아래 입력 줄 밑에 깔려서 화면이 머리줄 밖에 따로 둔다
// isOpen: 신고 시트 열림 여부, onClick: 신고 시트 열기
export function ConversationReportButton({isOpen, onClick}) {
    return (
        <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={onClick} className="relative flex cursor-pointer items-center gap-[4px] touch-target">
            <ThemeImg className="flex-none" src="/images/app-messages/icon_report.svg" darkSrc="/images/app-messages/icon_report_dark.svg" width={16} height={16} alt=""/>
            <span className={`font-semibold whitespace-nowrap ${bodySmallClassName} ${tertiaryTextClassName}`}>신고</span>
        </button>
    );
}

// onReported: 접수 화면이 있는 앱(회원)이 넘긴다. 없으면 알림 창. 트레이너앱은 이 시트 대신 전체 화면(TrainerReportScreen)을 쓴다
export function ConversationReportSheet({isOpen, onClose, api, conversationId, onReported = null}) {
    const titleId = useId();
    const [reason, setReason] = useState(null);
    const [isPolicyOpen, setIsPolicyOpen] = useState(false);
    const queryClient = useQueryClient();

    const reportMutation = useMutation({
        mutationFn: () => api.report(conversationId, {reason}),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['trainer', 'conversation-reports']});
            queryClient.invalidateQueries({queryKey: ['user', 'conversation-reports']});
            onClose();
            if (onReported) onReported(new Date(), reason);
            else showAlert({title: '신고를 접수했어요', description: getReportReceivedText(reason)});
        },
    });
    const isSubmitDisabled = reason === null || reportMutation.isPending;

    // 열 때마다 사유를 고르지 않은 채로 시작한다
    useEffect(() => {
        if (isOpen) setReason(null);
    }, [isOpen]);

    return (
        <>
            <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={panelClassName}>
                <SheetHandle onClose={onClose} className="top-[6px]"/>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-[22px]">
                    <h2 id={titleId} className={`font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>신고하는 이유를 알려주세요</h2>
                    <p className={`mt-[4px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>신고하면 운영자가 이 대화의 메시지를 확인해요. 상대에게는 신고한 사실을 알리지 않아요.</p>
                    <button type="button" aria-haspopup="dialog" onClick={() => setIsPolicyOpen(true)} className={`mt-[8px] block ${policyLinkButtonClassName}`}>{CONTENT_POLICY_TITLE} 보기</button>

                    <ReasonRadioGroup labels={FormatConversationReportReason} value={reason} onChange={setReason} labelledBy={titleId} className="mt-[20px] gap-[24px]" optionClassName="before:-inset-y-[12px]"/>
                </div>

                <div className="mt-[20px] flex-none px-[22px]">
                    <button type="button" onClick={() => reportMutation.mutate()} disabled={isSubmitDisabled} className={`h-[52px] w-full ${labelClassName} ${isSubmitDisabled ? disabledPrimaryButtonClassName : primaryButtonClassName}`}>신고하기</button>
                </div>
            </BottomSheet>
            {isPolicyOpen && <PolicyOverlay Policy={ContentPolicy} label={CONTENT_POLICY_TITLE} onClose={() => setIsPolicyOpen(false)}/>}
        </>
    );
}
