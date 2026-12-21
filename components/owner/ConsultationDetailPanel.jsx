'use client';

import {useState} from "react";
import {flushSync} from "react-dom";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import SidePanel from "@/components/owner/SidePanel";
import ConsultationRejectModal from "@/components/owner/ConsultationRejectModal";
import UserMessagePanel from "@/components/owner/UserMessagePanel";
import ThemeImg from "@/components/ThemeImg";
import PanelBackButton from "@/components/owner/PanelBackButton";
import {labelClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";
import ownerConsultationsApi from "@/lib/api/owner/ownerConsultationsApi";
import {ConsultationStatus, FormatConsultationStatus} from "@/enums/statuses";
import {FormatConsultationPurpose} from "@/enums/types";
import {CONSULTATION_ALREADY_ANSWERED_MESSAGE} from "@/lib/util/constants";
import {formatMinutesOfDay, formatMonthDayWeekday, formatReceivedTime, formatTime, getMinutesOfDay, isRejectedWith} from "@/lib/util/utils";

const consultationMinutes = 60;

const getDetails = (consultation) => {
    const visitTime = formatTime(consultation.visited_at);

    return [
        {label: '날짜', value: formatMonthDayWeekday(consultation.visited_at)},
        {label: '시간', value: `${visitTime} - ${formatMinutesOfDay(getMinutesOfDay(visitTime) + consultationMinutes)}`},
        {label: '방문 목적', value: FormatConsultationPurpose[consultation.purpose]},
        ...(consultation.description === null ? [] : [{label: '요청사항', value: consultation.description}]),
        ...(consultation.status === ConsultationStatus.PENDING ? [] : [{label: '상태', value: FormatConsultationStatus[consultation.status]}]),
        ...(consultation.status === ConsultationStatus.REJECTED ? [{label: '반려 사유', value: consultation.reject_reason}] : []),
    ];
};

const footerButtonClassName = 'flex h-[52px] min-w-0 cursor-pointer items-center justify-center rounded-[115.327px] whitespace-nowrap';

export default function ConsultationDetailPanel({consultation, isOpen, onClose}) {
    const [isMessageOpen, setIsMessageOpen] = useState(false);
    const [isRejectOpen, setIsRejectOpen] = useState(false);
    const queryClient = useQueryClient();

    const refreshConsultations = () => queryClient.invalidateQueries({queryKey: ['owner', 'consultations']});

    const closeIfCurrent = (consultationId) => {
        if (consultation === null || consultation.id !== consultationId) return;
        flushSync(() => setIsRejectOpen(false));
        onClose();
    };

    const handleAnswerError = (error, consultationId) => {
        refreshConsultations();
        if (isRejectedWith(error, CONSULTATION_ALREADY_ANSWERED_MESSAGE)) closeIfCurrent(consultationId);
    };

    const acceptMutation = useMutation({
        mutationFn: (consultationId) => ownerConsultationsApi.accept(consultationId),
        onSuccess: async (response, consultationId) => {
            await refreshConsultations();
            closeIfCurrent(consultationId);
        },
        onError: (error, consultationId) => handleAnswerError(error, consultationId),
    });

    const rejectMutation = useMutation({
        mutationFn: ({consultationId, rejectReason}) => ownerConsultationsApi.reject(consultationId, {reject_reason: rejectReason}),
        onSuccess: async (response, {consultationId}) => {
            await refreshConsultations();
            closeIfCurrent(consultationId);
        },
        onError: (error, {consultationId}) => handleAnswerError(error, consultationId),
    });

    const isAccepting = acceptMutation.isPending && consultation !== null && acceptMutation.variables === consultation.id;
    const isRejecting = rejectMutation.isPending && consultation !== null && rejectMutation.variables.consultationId === consultation.id;
    const isPending = isAccepting || isRejecting;
    const isAnswerable = consultation !== null && consultation.status === ConsultationStatus.PENDING;

    return (
        <>
            <SidePanel
                isOpen={isOpen}
                dimClassName="bg-[rgba(0,0,0,0.45)] dark:bg-[rgba(19,19,19,0.45)]"
                labelledBy="consultation-detail-title"
                panelClassName="w-[317.19px] border-r-[0.688px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]"
                resetScrollOnOpen
            >
                {consultation !== null && (
                <div className="flex min-h-full flex-col">
                    <div className="flex items-start pl-[19.29px]">
                        <PanelBackButton onClick={onClose} ariaLabel="닫기" className="mt-[20.89px]"/>
                        <div className="ml-[16.586px] min-w-0 pt-[17.28px] pr-[19px]">
                            <h2 id="consultation-detail-title" className={`text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold ${primaryTextClassName}`}>{consultation.center_user.name}</h2>
                            <p className="mt-[3px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{formatReceivedTime(consultation.created_at)}</p>
                        </div>
                    </div>

                    <dl className="flex flex-1 flex-col gap-[28px] px-[19px] pt-[20.35px] pb-[24px]">
                        {getDetails(consultation).map(detail => (
                            <div key={detail.label} className="flex flex-col gap-[8px]">
                                <dt className="text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{detail.label}</dt>
                                <dd className={`wrap-anywhere text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] font-bold ${primaryTextClassName}`}>{detail.value}</dd>
                            </div>
                        ))}
                    </dl>

                    <div className="ml-[19px] grid w-[280px] grid-cols-3 gap-[8px] px-[16px] pb-[13.16px]">
                        <button type="button" aria-haspopup="dialog" onClick={() => setIsMessageOpen(true)} aria-label="메시지" className={`${footerButtonClassName} border-[1.153px] border-[var(--prot-color-supporting-eeeeef)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
                            <ThemeImg className="size-[22.004px] flex-none" src="/images/owner-consultations/icon_message.svg" darkSrc="/images/owner-consultations/icon_message_dark.svg" width={22} height={22} alt=""/>
                        </button>
                        <button type="button" aria-haspopup="dialog" onClick={() => setIsRejectOpen(true)} disabled={!isAnswerable || isPending} className={`${footerButtonClassName} disabled:cursor-default disabled:opacity-40 ${labelClassName} font-semibold border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[8px] outline-none focus-visible:border-[rgba(245,67,54,0.4)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName}`}>
                            반려하기
                        </button>
                        <button type="button" onClick={() => acceptMutation.mutate(consultation.id)} disabled={!isAnswerable || isPending} className={`${footerButtonClassName} disabled:cursor-default disabled:opacity-40 ${labelClassName} font-semibold border border-transparent bg-[var(--prot-color-brand-primary)] px-[8px] text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] outline-none focus-visible:border-[rgba(245,67,54,0.4)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`}>
                            수락하기
                        </button>
                    </div>
                </div>
                )}
            </SidePanel>
            <ConsultationRejectModal userName={consultation === null ? '' : consultation.center_user.name} isOpen={isRejectOpen} isPending={isRejecting} onClose={() => setIsRejectOpen(false)} onReject={rejectReason => rejectMutation.mutate({consultationId: consultation.id, rejectReason})}/>
            <UserMessagePanel isOpen={isMessageOpen} onClose={() => setIsMessageOpen(false)} centerUser={consultation === null ? null : consultation.center_user}/>
        </>
    );
}
