'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import {bodySmallClassName, cardClassName, placeholderClassName, primaryTextClassName, secondaryTextClassName, settingsCardButtonClassName, textareaClassName} from "@/components/owner/ownerClassNames";
import ownerLessonRequestsApi from "@/lib/api/owner/ownerLessonRequestsApi";
import {showConfirm} from "@/lib/util/dialog";
import {formatDateTime} from "@/lib/util/utils";

const typeLabels = {CANCEL: '예약 취소', RESCHEDULE: '일정 변경', RESTORE: '회차 복구'};

const getRequestDetail = (request) => [
    `${typeLabels[request.type]} 요청`,
    request.type === 'RESCHEDULE' && `${formatDateTime(request.requested_started_at, '.')} 로 변경`,
    request.is_settled === 1 && '정산 마감한 수업 (금액은 바뀌지 않아요)',
    request.reason,
].filter(Boolean).join(' · ');

// 대시보드의 승인 요청. 기다리는 요청이 있을 때만 그린다. 시안이 없어 수업 확인 보류 카드를 본떴다 (예비 시안)
export default function DashboardLessonRequestCard() {
    const queryClient = useQueryClient();
    const [rejecting, setRejecting] = useState(null);
    const [reason, setReason] = useState('');
    const {data: requests, error, refetch} = useQuery({
        queryKey: ['owner', 'lesson-requests'],
        // 승인 요청을 받지 않는 서버에서는 카드를 그리지 않는다
        queryFn: () => ownerLessonRequestsApi.index({skipAlert: true, skipErrorPage: true}).then(response => response.data.data),
        retry: false,
    });
    const decideMutation = useMutation({
        mutationFn: ({id, rejectReason}) => (rejectReason === undefined ? ownerLessonRequestsApi.approve(id) : ownerLessonRequestsApi.reject(id, {reason: rejectReason})),
        onSuccess: () => setRejecting(null),
        onSettled: () => queryClient.invalidateQueries({queryKey: ['owner']}),
    });

    const approve = async (request) => {
        const isConfirmed = await showConfirm({
            title: `${typeLabels[request.type]} 요청을 승인할까요?`,
            description: `${request.member_name} 회원 · ${formatDateTime(request.scheduled_started_at, '.')}\n승인하면 바로 반영돼요.`,
            confirmLabel: '승인',
        });
        if (isConfirmed) decideMutation.mutate({id: request.id});
    };

    // 조회 실패를 '요청 없음' 으로 보이지 않는다. 404 는 승인 요청이 없는 서버다
    if (requests === undefined && error && error.response?.status !== 404) {
        return (
            <section className={`min-w-0 px-[19.67px] py-[16.67px] ${cardClassName}`}>
                <h2 className={`font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>승인 요청</h2>
                <p className={`mt-[10px] ${bodySmallClassName} ${secondaryTextClassName}`}>승인 요청을 불러오지 못했어요.</p>
                <button type="button" onClick={() => refetch()} className={`mt-[10px] ${settingsCardButtonClassName}`}>다시 시도</button>
            </section>
        );
    }
    if (requests === undefined || requests.length === 0) return null;

    return (
        <section className={`min-w-0 px-[19.67px] py-[16.67px] ${cardClassName}`}>
            <h2 className={`font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>승인 요청</h2>
            <ul className="mt-[10px] flex flex-col gap-[10px]">
                {requests.map(request => (
                    <li key={request.id} className="flex flex-wrap items-center justify-between gap-[8px]">
                        <span className="flex min-w-0 flex-col">
                            <span className={`${bodySmallClassName} ${primaryTextClassName}`}>{`${request.member_name} · ${request.trainer_name} 트레이너 · ${formatDateTime(request.scheduled_started_at, '.')}`}</span>
                            <span className={`wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{getRequestDetail(request)}</span>
                        </span>
                        <span className="flex gap-[6px]">
                            <button type="button" disabled={decideMutation.isPending} onClick={() => {
                                setReason('');
                                setRejecting(request);
                            }} className={settingsCardButtonClassName}>반려</button>
                            <button type="button" disabled={decideMutation.isPending} onClick={() => approve(request)} className={settingsCardButtonClassName}>승인</button>
                        </span>
                    </li>
                ))}
            </ul>
            <ConfirmModal
                isOpen={rejecting !== null}
                onClose={() => setRejecting(null)}
                title="반려 사유를 알려 주세요"
                description="입력한 사유가 요청한 사람에게 전달돼요."
                cancelLabel="닫기"
                onCancel={() => setRejecting(null)}
                confirmLabel="반려하기"
                isConfirmDisabled={reason.trim() === '' || decideMutation.isPending}
                onConfirm={() => decideMutation.mutate({id: rejecting.id, rejectReason: reason.trim()})}
            >
                <textarea aria-label="반려 사유" value={reason} maxLength={200} onChange={event => setReason(event.target.value)} className={`${textareaClassName} ${placeholderClassName}`}/>
            </ConfirmModal>
        </section>
    );
}
