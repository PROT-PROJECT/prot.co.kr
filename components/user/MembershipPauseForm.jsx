'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import PausePreview from "@/components/app/PausePreview";
import {FormatPauseStatus} from "@/enums/types";
import membershipPausesApi from "@/lib/api/membershipPausesApi";
import {showConfirm} from "@/lib/util/dialog";
import {formatKoreanDate} from "@/lib/util/utils";

// 회원의 휴회 신청, 내역, 조기 해제. 신청은 오늘부터이고 대표가 승인해야 적용된다 (개발·디자인 수정 요청서 32, 33쪽)
const pausesQueryKey = ['membership-pauses'];

const cardClassName = 'rounded-[18px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';
const inputClassName = 'mt-[4px] h-[44px] w-full rounded-[12px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-transparent px-[12px] dark:border-[var(--prot-dark-border-default)]';
const primaryButtonClassName = 'h-[48px] w-full cursor-pointer rounded-full bg-[var(--prot-color-brand-primary)] font-bold text-white disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)]';

const today = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Seoul'}).format(new Date());

export default function MembershipPauseForm() {
    const queryClient = useQueryClient();
    const [startedOn, setStartedOn] = useState('');
    const [endedOn, setEndedOn] = useState('');
    const hasPeriod = startedOn !== '' && endedOn !== '' && startedOn <= endedOn;
    const period = {started_on: startedOn, ended_on: endedOn};

    const pausesQuery = useQuery({
        queryKey: pausesQueryKey,
        queryFn: async () => (await membershipPausesApi.index()).data.data,
    });
    const previewQuery = useQuery({
        queryKey: [...pausesQueryKey, 'preview', startedOn, endedOn],
        queryFn: async () => (await membershipPausesApi.preview(period)).data.data,
        enabled: hasPeriod,
    });
    const preview = hasPeriod ? previewQuery.data : undefined;

    const refresh = () => queryClient.invalidateQueries({queryKey: pausesQueryKey});
    const storeMutation = useMutation({
        mutationFn: () => membershipPausesApi.store(period),
        onSuccess: () => {
            setStartedOn('');
            setEndedOn('');
            return refresh();
        },
    });
    const releaseMutation = useMutation({mutationFn: pauseId => membershipPausesApi.release(pauseId), onSuccess: refresh});

    const release = async pauseId => {
        const isConfirmed = await showConfirm({
            title: '휴회를 해제할까요?',
            description: '오늘부터 바로 이용할 수 있고, 안 쓴 일수는 만료일에서 다시 빠져요. 휴회 1회는 사용한 것으로 남고 취소된 예약은 돌아오지 않아요.',
            confirmLabel: '휴회 해제하고 바로 이용하기',
        });

        if (isConfirmed) releaseMutation.mutate(pauseId);
    };

    return (
        <main className="mt-[16px] flex flex-col gap-[16px] px-[20px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
            <section className={`flex flex-col gap-[12px] ${cardClassName}`}>
                <p>같은 헬스장의 회원권과 PT는 함께 휴회해요. 휴회 중에는 출입과 수업을 할 수 없어요.</p>
                <div className="grid grid-cols-2 gap-[8px]">
                    <label className="min-w-0 font-semibold">
                        시작일
                        <input type="date" min={today()} value={startedOn} onChange={event => setStartedOn(event.target.value)} className={inputClassName}/>
                    </label>
                    <label className="min-w-0 font-semibold">
                        종료일
                        <input type="date" min={startedOn || today()} value={endedOn} onChange={event => setEndedOn(event.target.value)} className={inputClassName}/>
                    </label>
                </div>
                {preview && <PausePreview preview={preview}/>}
                <button type="button" onClick={() => storeMutation.mutate()} disabled={!preview || preview.rejected_message !== null || storeMutation.isPending} className={primaryButtonClassName}>휴회 신청하기</button>
            </section>

            {pausesQuery.data?.map(pause => {
                const isPausedNow = pause.status === 'APPROVED' && pause.started_on <= today() && today() <= pause.ended_on;

                return (
                    <section key={pause.id} className={`flex flex-col gap-[6px] ${cardClassName}`}>
                        <p className="font-bold">{isPausedNow ? '휴회 중' : FormatPauseStatus[pause.status]}{pause.is_released === 1 ? ' · 조기 해제' : ''}</p>
                        <p>{pause.days > 0 ? `${formatKoreanDate(pause.started_on)} ~ ${formatKoreanDate(pause.ended_on)} (${pause.days}일)` : `${formatKoreanDate(pause.started_on)} 시작한 날 해제`}</p>
                        {pause.tickets.map(ticket => <p key={`${ticket.kind}-${ticket.id}`}>{ticket.name}: 만료일 {formatKoreanDate(ticket.new_ended_on)}</p>)}
                        {pause.reject_reason && <p>거절 사유: {pause.reject_reason}</p>}
                        {isPausedNow && <button type="button" onClick={() => release(pause.id)} disabled={releaseMutation.isPending} className={`mt-[8px] ${primaryButtonClassName}`}>휴회 해제하고 바로 이용하기</button>}
                    </section>
                );
            })}
        </main>
    );
}
