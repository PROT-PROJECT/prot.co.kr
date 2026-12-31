'use client';

import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import trainerChangeRequestsApi from "@/lib/api/trainer/trainerChangeRequestsApi";
import {SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {showConfirm} from "@/lib/util/dialog";
import {formatMonthDayTime} from "@/lib/util/utils";

const statusLabels = {APPROVED: '승인', REJECTED: '거절', WITHDRAWN: '회원 철회', CANCELED: '수업 취소', EXPIRED: '기한 지남'};

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const cardClassName = 'flex flex-col gap-[10px] rounded-[18px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const buttonClassName = `flex h-[44px] items-center justify-center rounded-full font-semibold whitespace-nowrap cursor-pointer disabled:cursor-default ${bodySmallClassName}`;

const rejectButtonClassName = `${buttonClassName} w-[120px] flex-none border border-[var(--prot-color-border-default)] dark:border-[var(--prot-dark-border-default)] ${primaryTextClassName}`;

const approveButtonClassName = `${buttonClassName} min-w-0 flex-1 bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

/*
 * 시간 변경 요청 (시안이 없어 승인 카드를 본뜬 예비 시안). bookingId 가 있으면 그 예약의 기다리는 요청만 그린다
 * 요청 API 가 없는 서버(404)에서는 아무것도 그리지 않는다
 */
export default function TrainerChangeRequests({bookingId = null, className = ''}) {
    const queryClient = useQueryClient();
    const {data: requests, error, refetch} = useQuery({
        queryKey: ['trainer', 'change-requests'],
        queryFn: () => trainerChangeRequestsApi.index({skipAlert: true, skipErrorPage: true}).then(response => response.data.data),
        retry: false,
        staleTime: 0,
    });
    const answerMutation = useMutation({
        mutationFn: ({id, isApproval}) => trainerChangeRequestsApi[isApproval ? 'approve' : 'reject'](id, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG),
        // 거절 문구(시간이 찼어요 등)는 axiosInstance 가 알린다. 성공, 실패 모두 다시 받는다
        onSettled: () => queryClient.invalidateQueries({queryKey: ['trainer']}),
    });

    const answer = async (request, isApproval) => {
        const isConfirmed = await showConfirm({
            title: isApproval ? '시간 변경을 승인할까요?' : '변경 요청을 거절할까요?',
            description: isApproval
                ? `원래: ${formatMonthDayTime(request.scheduled_started_at)}\n변경: ${formatMonthDayTime(request.requested_started_at)}`
                : `${formatMonthDayTime(request.scheduled_started_at)} 그대로 수업해요.`,
            confirmLabel: isApproval ? '변경 승인' : '변경 거절',
            isDestructive: !isApproval,
        });
        if (isConfirmed) answerMutation.mutate({id: request.id, isApproval});
    };

    if (requests === undefined) {
        if (!error || error.response?.status === 404 || error.response?.status === 403) return null;
        return (
            <section className={className}>
                <p className={`${bodySmallClassName} ${secondaryTextClassName}`}>시간 변경 요청을 불러오지 못했어요. <button type="button" onClick={() => refetch()} className="cursor-pointer font-semibold underline">다시 시도</button></p>
            </section>
        );
    }

    const shown = bookingId === null ? requests : requests.filter(request => request.status === 'PENDING' && request.pt_booking_id === Number(bookingId));
    if (shown.length === 0) return null;

    return (
        <section className={`flex flex-col gap-[8px] ${className}`}>
            <h2 className={`pl-[8px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>시간 변경 요청</h2>
            <ul className="flex flex-col gap-[8px]">
                {shown.map(request => {
                    const isWaiting = request.status === 'PENDING';
                    const rows = [
                        isWaiting && ['원래 시간', formatMonthDayTime(request.scheduled_started_at)],
                        ['희망 시간', formatMonthDayTime(request.requested_started_at)],
                        isWaiting && ['수업 길이', `${request.lesson_minutes}분`],
                        isWaiting && ['승인 기한', formatMonthDayTime(request.approval_deadline_at)],
                        request.reason && ['사유', request.reason],
                    ].filter(Boolean);

                    return (
                        <li key={request.id} className={cardClassName}>
                            <div className="flex items-center justify-between gap-[12px]">
                                <span className={`min-w-0 truncate font-bold ${primaryTextClassName}`}>{`${request.member_name} 회원`}</span>
                                {!isWaiting && <span className={`flex-none ${bodySmallClassName} ${secondaryTextClassName}`}>{statusLabels[request.status]}</span>}
                            </div>
                            <dl className={`flex flex-col gap-[6px] ${bodySmallClassName}`}>
                                {rows.map(([label, value]) => (
                                    <div key={label} className="flex items-start justify-between gap-[12px]">
                                        <dt className={`flex-none ${secondaryTextClassName}`}>{label}</dt>
                                        <dd className={`min-w-0 text-right font-semibold wrap-anywhere ${primaryTextClassName}`}>{value}</dd>
                                    </div>
                                ))}
                            </dl>
                            {isWaiting && (
                                <div className="flex gap-[8px]">
                                    <button type="button" disabled={answerMutation.isPending} onClick={() => answer(request, false)} className={rejectButtonClassName}>변경 거절</button>
                                    <button type="button" disabled={answerMutation.isPending} onClick={() => answer(request, true)} className={approveButtonClassName}>변경 승인</button>
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
