'use client';

import {useState} from "react";
import Link from "next/link";
import {useSearchParams} from "next/navigation";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import PausePreview from "@/components/app/PausePreview";
import {modalCancelButtonClassName, modalInputClassName, modalSaveButtonClassName, settingsCardClassName} from "@/components/owner/ownerClassNames";
import {FormatPauseStatus} from "@/enums/types";
import ownerMembershipPausesApi from "@/lib/api/owner/ownerMembershipPausesApi";
import {showConfirm} from "@/lib/util/dialog";
import {formatKoreanDate} from "@/lib/util/utils";

// 대표의 휴회 승인·거절·직접 등록 (개발·디자인 수정 요청서 32, 33쪽)
// 직접 등록은 회원 관리의 행 메뉴 '휴회 관리'(?center_user_id=)로 들어온다. 지난 날짜로 등록하면 사유가 필요하다
const pausesQueryKey = ['owner', 'membership-pauses'];

const today = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Seoul'}).format(new Date());

function RegisterForm({centerUserId, memberName, onDone}) {
    const [startedOn, setStartedOn] = useState('');
    const [endedOn, setEndedOn] = useState('');
    const [retroReason, setRetroReason] = useState('');
    const hasPeriod = startedOn !== '' && endedOn !== '' && startedOn <= endedOn;
    const isRetro = startedOn !== '' && startedOn < today();
    const params = {center_user_id: centerUserId, started_on: startedOn, ended_on: endedOn};

    const previewQuery = useQuery({
        queryKey: [...pausesQueryKey, 'preview', centerUserId, startedOn, endedOn],
        queryFn: async () => (await ownerMembershipPausesApi.preview(params)).data.data,
        enabled: hasPeriod,
    });
    const preview = hasPeriod ? previewQuery.data : undefined;
    const storeMutation = useMutation({
        mutationFn: () => ownerMembershipPausesApi.store({...params, retro_reason: isRetro ? retroReason.trim() : null}),
        onSuccess: () => {
            setStartedOn('');
            setEndedOn('');
            setRetroReason('');
            return onDone();
        },
    });
    const canSubmit = preview && preview.rejected_message === null && (!isRetro || retroReason.trim() !== '') && !storeMutation.isPending;

    return (
        <section className={`mt-[16px] flex max-w-[560px] flex-col gap-[12px] p-[20px] ${settingsCardClassName}`}>
            <h2 className="font-extrabold">{memberName} 회원 휴회 직접 등록</h2>
            <div className="grid grid-cols-2 gap-[12px]">
                <label className="min-w-0 font-semibold">시작일<input type="date" value={startedOn} onChange={event => setStartedOn(event.target.value)} className={`px-[12px] ${modalInputClassName}`}/></label>
                <label className="min-w-0 font-semibold">종료일<input type="date" min={startedOn} value={endedOn} onChange={event => setEndedOn(event.target.value)} className={`px-[12px] ${modalInputClassName}`}/></label>
            </div>
            {isRetro && (
                <label className="font-semibold">소급 사유<input type="text" maxLength={200} value={retroReason} onChange={event => setRetroReason(event.target.value)} className={`px-[12px] ${modalInputClassName}`}/></label>
            )}
            {preview && <PausePreview preview={preview}/>}
            <button type="button" onClick={() => storeMutation.mutate()} disabled={!canSubmit} className={modalSaveButtonClassName}>예약 확인 후 휴회 등록</button>
        </section>
    );
}

function PauseCard({pause, onDone}) {
    const [reason, setReason] = useState(null);
    const isPending = pause.status === 'PENDING';

    const previewQuery = useQuery({
        queryKey: [...pausesQueryKey, pause.id],
        queryFn: async () => (await ownerMembershipPausesApi.show(pause.id)).data.data,
        enabled: isPending,
    });
    const approveMutation = useMutation({mutationFn: () => ownerMembershipPausesApi.approve(pause.id), onSettled: onDone});
    const rejectMutation = useMutation({mutationFn: () => ownerMembershipPausesApi.reject(pause.id, {reason: reason.trim()}), onSettled: onDone});
    const isBusy = approveMutation.isPending || rejectMutation.isPending;

    const approve = async () => {
        if (await showConfirm({title: '휴회를 승인할까요?', description: `취소될 PT 예약 ${previewQuery.data.cancellations.length}건`, confirmLabel: '승인하기'})) {
            approveMutation.mutate();
        }
    };

    return (
        <li className={`flex flex-col gap-[6px] p-[20px] ${settingsCardClassName}`}>
            <p className="font-extrabold">{pause.member_name} · {FormatPauseStatus[pause.status]}{pause.is_released === 1 ? ' · 조기 해제' : ''}</p>
            <p>{formatKoreanDate(pause.started_on)}{pause.days > 0 ? ` ~ ${formatKoreanDate(pause.ended_on)} (${pause.days}일)` : ' 시작한 날 해제'}</p>
            {pause.retro_reason && <p>소급 사유: {pause.retro_reason}</p>}
            {pause.reject_reason && <p>거절 사유: {pause.reject_reason}</p>}
            {pause.tickets.map(ticket => <p key={`${ticket.kind}-${ticket.id}`}>{ticket.name}: 만료일 {formatKoreanDate(ticket.new_ended_on)}</p>)}
            {isPending && previewQuery.data && <PausePreview preview={previewQuery.data}/>}
            {isPending && reason !== null && (
                <label className="font-semibold">거절 사유<input type="text" autoFocus maxLength={200} value={reason} onChange={event => setReason(event.target.value)} className={`px-[12px] ${modalInputClassName}`}/></label>
            )}
            {isPending && (
                <div className="mt-[8px] flex gap-[8px]">
                    <button type="button" onClick={() => (reason === null ? setReason('') : rejectMutation.mutate())} disabled={isBusy || (reason !== null && reason.trim() === '')} className={modalCancelButtonClassName}>거절</button>
                    <button type="button" onClick={approve} disabled={isBusy || !previewQuery.data || previewQuery.data.rejected_message !== null} className={modalSaveButtonClassName}>예약 확인 후 휴회 승인</button>
                </div>
            )}
        </li>
    );
}

export default function MembershipPauseBoard() {
    const queryClient = useQueryClient();
    const centerUserId = Number(useSearchParams().get('center_user_id')) || null;
    const pausesQuery = useQuery({
        queryKey: [...pausesQueryKey, 'list', centerUserId],
        queryFn: async () => (await ownerMembershipPausesApi.index(centerUserId ? {center_user_id: centerUserId} : {})).data,
    });
    const refresh = () => queryClient.invalidateQueries({queryKey: pausesQueryKey});
    const pauses = pausesQuery.data?.data;
    const memberName = pausesQuery.data?.member_name;

    return (
        <div className="text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]">
            {centerUserId && (
                <>
                    <Link href="/owner/pauses" className="mt-[8px] inline-block underline">전체 신청 보기</Link>
                    {/* 누구의 휴회인지 확인되기 전에는 등록 칸을 열지 않는다 */}
                    {memberName && <RegisterForm key={centerUserId} centerUserId={centerUserId} memberName={memberName} onDone={refresh}/>}
                </>
            )}
            {pauses?.length === 0 && <p className="mt-[16px]">휴회 내역이 없어요</p>}
            <ul className="mt-[16px] flex max-w-[560px] flex-col gap-[12px]">
                {pauses?.map(pause => <PauseCard key={pause.id} pause={pause} onDone={refresh}/>)}
            </ul>
        </div>
    );
}
