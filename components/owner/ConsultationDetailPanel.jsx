'use client';

import {useState} from "react";
import {flushSync} from "react-dom";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import SidePanel from "@/components/owner/SidePanel";
import ConsultationRejectModal from "@/components/owner/ConsultationRejectModal";
import ConsultationResultModal from "@/components/owner/ConsultationResultModal";
import UserMessagePanel from "@/components/owner/UserMessagePanel";
import ThemeImg from "@/components/ThemeImg";
import PanelBackButton from "@/components/owner/PanelBackButton";
import {labelClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";
import ownerConsultationsApi from "@/lib/api/owner/ownerConsultationsApi";
import {ConsultationStatus, FormatConsultationStatus} from "@/enums/statuses";
import {FormatConsultationPurpose} from "@/enums/types";
import {CONSULTATION_ALREADY_ANSWERED_MESSAGE} from "@/lib/util/constants";
import {formatMinutesOfDay, formatMonthDayWeekday, formatReceivedTime, formatTime, getMinutesOfDay, isRejectedWith, isTodayOrPast} from "@/lib/util/utils";
import {showToast} from "@/lib/util/toast";
import {showConfirm, showAlert} from "@/lib/util/dialog";

// 상담 신청 확인 패널. Figma 회원 상담 신청 내역04_확인버튼 혹은 해당 상담 신청 클릭시(1:1443) 의 오른쪽 패널(1:1865), 다크(31:34245) 317x960
// 목록의 확인 버튼과 신청 행, 캘린더의 상담 칸으로 연다. Figma 에 여는 연결은 없고 프레임 이름을 따랐다. 전환은 대표 웹의 다른 오른쪽 패널과 같다 (SidePanel)
// 딤은 Figma 프레임에 그려진 색이다 (밝은 시안 검정 45%, 다크 시안 #131313 45%)
// 닫기: 수락하기(31:72871) 는 Figma CLOSE 다. 왼쪽 위 화살표는 Figma 연결이 없지만 띄운 화면의 뒤로가기라 같이 닫는다
// 반려하기(31:72863)는 Figma CLOSE 지만 Figma 메모 "상담 반려 사유 입력_A9" 를 따라 패널 위에 상담 반려 모달(ConsultationRejectModal)을 띄운다
//   모달의 반려하기는 모달과 패널을 함께 닫고, 취소는 모달만 닫는다
// 값은 누른 목록 행, 캘린더 칸의 상담 신청이다 (05 화면별 API 104). 제목 아래는 신청한 때('3시간 전'), 날짜는 방문일 '3월 14일 (월)', 시간은 방문 시각부터 1시간 '19:00 - 20:00'
//   방문 목적은 FormatConsultationPurpose 문구('회원권 등록')다 (Figma '회원권문의'). 요청 사항을 비워 신청했으면 그 줄을 그리지 않는다
// 수락하기: PATCH /api/owner/consultations/{id}/accept, 반려하기: PATCH .../reject (reject_reason). 처리하면 상담 신청 목록, 캘린더, 건수와 대시보드 상담 카드를 다시 받고 닫는다
//   방문 시간이 지난 신청의 수락처럼 서버가 거절하면 문구가 알림으로 뜨고 패널에 머문다. 처리하는 동안 두 버튼을 막는다
//   다른 곳에서 먼저 처리해 '이미 처리한 상담 신청입니다' 로 거절되면 알림 뒤 목록을 다시 받고 패널을 닫는다 (패널은 누를 때의 행 값을 쓴다)
//   처리하는 중에 패널을 닫고 다른 신청을 열었으면, 앞 신청의 처리가 끝나도 지금 띄운 패널은 닫지 않는다
// 이미 처리한 신청(수락, 반려)은 Figma 에 없는 모습이라 처리 결과 줄('상태 수락', 반려면 '반려 사유')을 더하고 수락하기, 반려하기를 누를 수 없게 둔다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 대표연동-8 일부)

// 상담 완료와 결과 (completed_at, result 는 Spring 응답에만 있다. 없으면 아래 버튼과 줄은 예전 그대로다). Figma 에 시안이 없는 예비 시안이다
//   수락한 상담은 방문일부터 아래 버튼이 '상담 완료'이고, 누르면 결과 입력 모달이 한 번 뜬다. 완료한 상담은 '결과 입력' 또는 '결과 수정'이다
//   방문 시각이 지나거나 수락, 반려할 때는 모달을 열지 않는다
//   탈퇴한 회원(member_withdrawn)은 결과를 적지 않는다. 서버도 거절한다

// 상담 한 건의 길이 (분). 상담 신청 시간 칸은 정각에 시작하는 1시간이다
const consultationMinutes = 60;

// 신청 내용 줄
const getDetails = (consultation) => {
    const visitTime = formatTime(consultation.visited_at);

    return [
        {label: '날짜', value: formatMonthDayWeekday(consultation.visited_at)},
        {label: '시간', value: `${visitTime} - ${formatMinutesOfDay(getMinutesOfDay(visitTime) + consultationMinutes)}`},
        {label: '방문 목적', value: FormatConsultationPurpose[consultation.purpose]},
        ...(consultation.description === null ? [] : [{label: '요청사항', value: consultation.description}]),
        ...(consultation.status === ConsultationStatus.PENDING ? [] : [{label: '상태', value: consultation.completed_at ? '상담 완료' : FormatConsultationStatus[consultation.status]}]),
        ...(consultation.completed_at ? [{label: '상담 결과', value: consultation.result ?? (consultation.member_withdrawn ? '탈퇴한 회원' : '결과 미입력')}] : []),
        ...(consultation.status === ConsultationStatus.REJECTED ? [{label: '반려 사유', value: consultation.reject_reason}] : []),
    ];
};

// 아래 버튼 세 개의 공통 모양. PROT / Button (Size=Large) 는 키보드로 초점이 오면 Figma Focus 상태(테두리 brand primary 40%)가 된다
const footerButtonClassName = 'flex h-[52px] min-w-0 cursor-pointer items-center justify-center rounded-[115.327px] whitespace-nowrap';

// consultation: 띄운 상담 신청 (처음 열기 전에는 null), isOpen: 열림 여부, onClose: 닫기
export default function ConsultationDetailPanel({consultation: selected, isOpen, onClose}) {
    // 완료, 결과 저장 뒤에 서버가 돌려준 값. 패널은 누를 때의 행 값을 써서 덮어 보여 준다
    const [saved, setSaved] = useState(null);
    const consultation = saved !== null && selected !== null && saved.id === selected.id ? {...selected, ...saved} : selected;
    const [isResultOpen, setIsResultOpen] = useState(false);
    // 상담 신청한 회원과의 메시지 패널 (회원 관리와 같은 패널)
    const [isMessageOpen, setIsMessageOpen] = useState(false);
    const [isRejectOpen, setIsRejectOpen] = useState(false);
    const queryClient = useQueryClient();

    // 대시보드 상담 카드도 ['owner', 'consultations'] 로 받는다 (대시보드 KPI 에는 상담 건수가 없다)
    const refreshConsultations = () => queryClient.invalidateQueries({queryKey: ['owner', 'consultations']});

    // 처리를 마친 신청이 지금 띄운 신청이면 패널을 닫는다 (반려는 모달을 먼저 닫는다)
    // 둘을 한 번에 닫으면 모달이 초점을 닫히는 패널 안 반려하기로 돌려 초점이 화면에서 빠진다. 모달을 먼저 닫아 초점을 패널로 돌린 뒤 패널을 닫아 연 버튼으로 돌린다 (트레이너앱 AvailabilityRegister 와 같은 방식)
    const closeIfCurrent = (consultationId) => {
        if (consultation === null || consultation.id !== consultationId) return;
        flushSync(() => setIsRejectOpen(false));
        onClose();
    };

    // 이미 처리된 신청이면 다시 받은 값으로 보게 패널을 닫는다. 다른 거절(방문 시간이 지남 등)은 패널에 머문다
    const handleAnswerError = (error, consultationId) => {
        refreshConsultations();
        if (!isRejectedWith(error, CONSULTATION_ALREADY_ANSWERED_MESSAGE)) return;
        closeIfCurrent(consultationId);
        showAlert({title: '이미 처리된 신청입니다', description: '다른 관리자가 응답했거나 회원이 신청을 취소했습니다.', buttonLabel: '목록 새로고침'});
    };

    const acceptMutation = useMutation({
        mutationFn: (consultationId) => ownerConsultationsApi.accept(consultationId, {}, {skipAlertMessages: [CONSULTATION_ALREADY_ANSWERED_MESSAGE]}),
        onSuccess: async (response, consultationId) => {
            showToast('상담을 수락했습니다.');
            await refreshConsultations();
            closeIfCurrent(consultationId);
        },
        onError: (error, consultationId) => handleAnswerError(error, consultationId),
    });

    const rejectMutation = useMutation({
        mutationFn: ({consultationId, rejectReason}) => ownerConsultationsApi.reject(consultationId, {reject_reason: rejectReason}, {skipAlertMessages: [CONSULTATION_ALREADY_ANSWERED_MESSAGE]}),
        onSuccess: async (response, {consultationId}) => {
            showToast('반려 사유를 보냈습니다.');
            await refreshConsultations();
            closeIfCurrent(consultationId);
        },
        onError: (error, {consultationId}) => handleAnswerError(error, consultationId),
    });

    const completeMutation = useMutation({
        mutationFn: (consultationId) => ownerConsultationsApi.complete(consultationId),
        onSuccess: (response, consultationId) => {
            refreshConsultations();
            // 응답을 기다리는 동안 닫았거나 다른 신청을 열었으면 그 화면에 입력창을 열지 않는다
            if (!isOpen || consultation?.id !== consultationId) return;
            setSaved(response.data.data);
            setIsResultOpen(!response.data.data.member_withdrawn);
        },
    });

    const resultMutation = useMutation({
        mutationFn: ({consultationId, result}) => ownerConsultationsApi.saveResult(consultationId, {result}),
        onSuccess: (response, {consultationId}) => {
            showToast('상담 결과를 저장했어요.');
            refreshConsultations();
            if (consultation?.id !== consultationId) return;
            setSaved(response.data.data);
            setIsResultOpen(false);
        },
    });

    const isAccepted = consultation !== null && consultation.status === ConsultationStatus.ACCEPTED;
    const canComplete = isAccepted && consultation.completed_at === null && isTodayOrPast(consultation.visited_at);
    const canWriteResult = isAccepted && Boolean(consultation.completed_at) && !consultation.member_withdrawn;

    // 지금 띄운 신청을 처리하는 중인지. 다른 신청을 처리하는 중이면 이 패널의 버튼은 막지 않는다
    const isAccepting = acceptMutation.isPending && consultation !== null && acceptMutation.variables === consultation.id;
    const isRejecting = rejectMutation.isPending && consultation !== null && rejectMutation.variables.consultationId === consultation.id;
    const isPending = isAccepting || isRejecting;
    const isAnswerable = consultation !== null && consultation.status === ConsultationStatus.PENDING;

    // Figma 14 상담 / 수락
    const confirmAccept = async () => {
        const [date, time, purpose] = getDetails(consultation).map(({value}) => value);
        const isConfirmed = await showConfirm({
            title: '상담 일정을 확정할까요?',
            description: `${consultation.center_user.name} 회원에게 확정 일정을 안내합니다.`,
            detail: `${date} ${time} · ${purpose}`,
            confirmLabel: '수락하기',
            cancelLabel: '취소',
        });
        if (isConfirmed) acceptMutation.mutate(consultation.id);
    };

    return (
        <>
            <SidePanel
                isOpen={isOpen}
                onClose={onClose}
                dimClassName="bg-[rgba(0,0,0,0.45)] dark:bg-[rgba(19,19,19,0.45)]"
                labelledBy="consultation-detail-title"
                panelClassName="w-[317.19px] border-r-[0.688px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]"
                resetScrollOnOpen
            >
                {consultation !== null && (
                <div className="flex min-h-full flex-col">
                    <div className="flex items-start pl-[19.29px]">
                        {/* 패널을 닫는다 */}
                        <PanelBackButton onClick={onClose} ariaLabel="닫기" className="mt-[20.89px]"/>
                        {/* 신청한 회원 이름과 신청 시점 */}
                        <div className="ml-[16.586px] min-w-0 pt-[17.28px] pr-[19px]">
                            <h2 id="consultation-detail-title" className={`text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold ${primaryTextClassName}`}>{consultation.center_user.name}</h2>
                            <p className="mt-[3px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{formatReceivedTime(consultation.created_at)}</p>
                        </div>
                    </div>

                    {/* 신청 내용. 요청사항은 회원이 쓴 글이라 길면 줄을 바꾼다 */}
                    <dl className="flex flex-1 flex-col gap-[28px] px-[19px] pt-[20.35px] pb-[24px]">
                        {getDetails(consultation).map(detail => (
                            <div key={detail.label} className="flex flex-col gap-[8px]">
                                <dt className="text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{detail.label}</dt>
                                <dd className={`wrap-anywhere text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] font-bold ${primaryTextClassName}`}>{detail.value}</dd>
                            </div>
                        ))}
                    </dl>

                    {/* 아래 버튼. Figma 는 세 버튼을 같은 폭으로 나누고 패널 아래에서 13.16px 위에 둔다 */}
                    <div className="ml-[19px] grid w-[280px] grid-cols-3 gap-[8px] px-[16px] pb-[13.16px]">
                        {/* PROT / Icon Button (Kind=Icon Button 60). 메시지 화면으로 가는 연결이 Figma 에 없어 회원 관리의 메시지 패널(UserMessagePanel, 1:15136)을 이 패널 위에 띄운다 (사용자 지시 12-01) */}
                        <button type="button" aria-haspopup="dialog" onClick={() => setIsMessageOpen(true)} aria-label="메시지" className={`${footerButtonClassName} border-[1.153px] border-[var(--prot-color-supporting-eeeeef)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
                            <ThemeImg className="size-[22.004px] flex-none" src="/images/owner-consultations/icon_message.svg" darkSrc="/images/owner-consultations/icon_message_dark.svg" width={22} height={22} alt=""/>
                        </button>
                        {canComplete || canWriteResult ? (
                        <button type="button" onClick={() => canComplete ? completeMutation.mutate(consultation.id) : setIsResultOpen(true)} disabled={completeMutation.isPending} className={`col-span-2 ${footerButtonClassName} disabled:cursor-default disabled:opacity-40 ${labelClassName} font-semibold border border-transparent bg-[var(--prot-color-brand-primary)] px-[8px] text-[color:var(--prot-color-text-inverse)] outline-none focus-visible:border-[rgba(245,67,54,0.4)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`}>
                            {canComplete ? '상담 완료' : consultation.result === null ? '결과 입력' : '결과 수정'}
                        </button>
                        ) : (<>
                        {/* PROT / Button (Kind=Secondary). 상담 반려 모달을 띄운다 */}
                        <button type="button" aria-haspopup="dialog" onClick={() => setIsRejectOpen(true)} disabled={!isAnswerable || isPending} className={`${footerButtonClassName} disabled:cursor-default disabled:opacity-40 ${labelClassName} font-semibold border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[8px] outline-none focus-visible:border-[rgba(245,67,54,0.4)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName}`}>
                            반려하기
                        </button>
                        {/* PROT / Button (Kind=Primary). 다크 시안은 그림자가 없다 */}
                        <button type="button" onClick={confirmAccept} disabled={!isAnswerable || isPending} className={`${footerButtonClassName} disabled:cursor-default disabled:opacity-40 ${labelClassName} font-semibold border border-transparent bg-[var(--prot-color-brand-primary)] px-[8px] text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] outline-none focus-visible:border-[rgba(245,67,54,0.4)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`}>
                            수락하기
                        </button>
                        </>)}
                    </div>
                </div>
                )}
            </SidePanel>
            {/* 상담 반려 사유 입력. Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면") */}
            <ConsultationRejectModal userName={consultation === null ? '' : consultation.center_user.name} isOpen={isRejectOpen} isPending={isRejecting} onClose={() => setIsRejectOpen(false)} onReject={rejectReason => rejectMutation.mutate({consultationId: consultation.id, rejectReason})}/>
            <ConsultationResultModal isOpen={isResultOpen} isPending={resultMutation.isPending} initialResult={consultation?.result ?? null} onClose={() => setIsResultOpen(false)} onSave={result => resultMutation.mutate({consultationId: consultation.id, result})}/>
            {/* 상담 신청한 회원과의 메시지 패널. 상담 패널 위에 뜬다 */}
            <UserMessagePanel isOpen={isMessageOpen} onClose={() => setIsMessageOpen(false)} centerUser={consultation === null ? null : consultation.center_user}/>
        </>
    );
}
