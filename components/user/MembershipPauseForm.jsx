'use client';

import {useEffect, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import FlowScreen, {FlowRow, FlowSection, StateModal, flowPrimaryClassName, flowSecondaryClassName, flowSubClassName} from "@/components/app/FlowScreen";
import {PauseRow} from "@/components/app/PauseParts";
import useCurrentMembershipQuery from "@/hooks/useCurrentMembershipQuery";
import membershipPausesApi from "@/lib/api/membershipPausesApi";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {pushOverlayClose} from "@/lib/util/overlayStack";
import {addDays, countDays, daysLabel, countLabel, getMaxDays, isBlocked, kindLabel, monthDay, shortDate, todayText} from "@/lib/util/pause";

/*
 * 회원의 이용권 휴회 (Figma '회원 / 동시 휴회와 조기 해제' 2186:50582 ~ 2186:50890, '휴회 / 한도 소진' 2186:65125)
 * 신청 가능 한도 → 만료일과 취소될 수업 → 승인 대기 → 휴회 중 → 조기 해제 확인 → 재개 및 처리 이력
 */
const pausesQueryKey = ['membership-pauses'];

const subClassName = `mt-[4px] ${flowSubClassName}`;

// 통합 회원권의 이용 지점에서 예전에 승인한 PT 만의 휴회는 센터 출입을 막지 않는다. 서버 체크인 규칙과 같다
// 회원권 항목은 new_started_on 이 없는 것만 멈춘 것이다 (날짜만 밀린 항목은 멈춘 것이 아니다). PHP 응답에는 bundle_id 가 없어 항상 출입 제한으로 안내한다
const canEnter = (membership, tickets) => Boolean(membership?.is_active) && membership.bundle_id != null && membership.bundle_id !== membership.id
    && !tickets.some(ticket => ticket.kind === 'membership' && ticket.new_started_on == null);

const countPaused = (tickets) => tickets?.filter(ticket => ticket.new_started_on == null).length;

function Screen(props) {
    return <FlowScreen fallbackHref="/mypage/membership" {...props}/>;
}

const openPicker = (event) => {
    try {
        event.currentTarget.showPicker?.();
    } catch {
        // 못 여는 브라우저는 칸을 누른 기본 동작에 맡긴다
    }
};

// 시안은 날짜를 '오늘 · 2026.05.14' 글자로 보여 준다. 글자 위에 투명한 날짜 칸을 겹쳐 눌러서 고른다 (PC 는 showPicker 로 연다)
function DateRow({label, value, today, min, onChange}) {
    return (
        <label className="flex h-[32px] items-center justify-between gap-[12px]">
            <span className={flowSubClassName}>{label}</span>
            <span className="relative flex h-full min-w-[140px] items-center justify-end">
                <input type="date" value={value} min={min} onChange={event => onChange(event.target.value)} onClick={openPicker} className="peer absolute inset-x-0 -inset-y-[4px] w-full cursor-pointer text-[16px] opacity-0"/>
                <span aria-hidden="true" className="pointer-events-none rounded-[4px] font-bold text-[#E25241] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                    {value === '' ? '날짜 선택' : `${value === today ? '오늘 · ' : ''}${value.replaceAll('-', '.')}`}
                </span>
            </span>
        </label>
    );
}

// isPreview: 신청 전 확인 화면은 트레이너가 왼쪽, 수업 일시가 오른쪽이다
function Cancellations({title, rows, isPreview = false, isDone = false}) {
    return (
        <FlowSection title={title}>
            {rows.length === 0 && <p>취소될 PT 예약이 없어요</p>}
            {rows.map(row => {
                const when = `${monthDay(row.scheduled_started_at)} ${row.scheduled_started_at.slice(11, 16)}`;
                const trainer = `${row.trainer_name} 트레이너`;

                return <PauseRow key={row.scheduled_started_at} label={isPreview ? trainer : when} value={isPreview ? when : trainer}/>;
            })}
            {isPreview && rows.length > 0 && <p className={subClassName}>승인되면 이 수업은 자동으로 취소돼요.</p>}
            {isDone && rows.length > 0 && <>
                <PauseRow label="처리 상태" value="취소 완료" isAccent/>
                <p className={subClassName}>휴회를 조기에 해제해도 예약은 복구되지 않아요. <Link href="/trainers" className="underline">다시 예약하기</Link></p>
            </>}
        </FlowSection>
    );
}

const HELD_PREFIX = '휴회를 끝내기 전에 예약을 확인해 주세요.';

export default function MembershipPauseForm() {
    const queryClient = useQueryClient();
    const [view, setView] = useState('main');
    const [isNoticeClosed, setIsNoticeClosed] = useState(false);
    const router = useRouter();
    const [startedOn, setStartedOn] = useState(todayText);
    const [endedOn, setEndedOn] = useState('');
    const today = todayText();

    // 내역, 신청 확인, 조기 해제는 같은 주소의 안쪽 화면이라 안드로이드 뒤로가기는 첫 화면으로 돌리고, iOS 밀기는 그동안 끈다 (overlayStack)
    useEffect(() => {
        if (view === 'main') return;
        return pushOverlayClose(() => setView('main'));
    }, [view]);

    const membershipQuery = useCurrentMembershipQuery({skipAlert: true});
    const centerName = membershipQuery.data?.center?.name;
    const pausesQuery = useQuery({
        queryKey: pausesQueryKey,
        queryFn: async () => (await membershipPausesApi.index()).data,
    });
    const pauses = pausesQuery.data?.data ?? [];
    const limits = pausesQuery.data?.limits ?? [];
    const pending = pauses.find(pause => pause.status === 'PENDING');
    const approved = pauses.find(pause => pause.status === 'APPROVED' && pause.ended_on >= today);
    const isPausedNow = Boolean(approved) && approved.started_on <= today;
    // 끝났거나 조기 해제한 휴회에만 '다시 사용할 수 있어요'라고 한다
    const isLatestOver = pauses[0]?.status === 'APPROVED' && (pauses[0].is_released === 1 || pauses[0].ended_on < today);

    // 확인 화면은 고른 기간, 승인 대기 화면은 신청한 기간으로 미리보기를 받는다
    const period = pending ? {started_on: pending.started_on, ended_on: pending.ended_on} : {started_on: startedOn, ended_on: endedOn};
    const previewQuery = useQuery({
        queryKey: [...pausesQueryKey, 'preview', period.started_on, period.ended_on],
        queryFn: async () => (await membershipPausesApi.preview(period)).data.data,
        enabled: Boolean(pending) || (view === 'confirm' && endedOn !== ''),
    });
    const preview = previewQuery.data;

    const refresh = () => queryClient.invalidateQueries({queryKey: pausesQueryKey});
    const storeMutation = useMutation({
        mutationFn: () => membershipPausesApi.store(period),
        onSuccess: async () => {
            await refresh();
            setEndedOn('');
            setView('main');
        },
    });
    const releaseMutation = useMutation({
        mutationFn: () => membershipPausesApi.release(approved.id),
        onSuccess: async () => {
            await refresh();
            setView('history');
        },
        onError: async (error) => {
            const message = error.response?.data?.message;
            if (!message || ![403, 422].includes(error.response.status)) return;
            // 새 만료일을 넘는 예약이 있어 해제를 미룬 때. 첫 문장을 제목으로 쓴다
            if (!message.startsWith(HELD_PREFIX)) {
                showAlert({title: message});
                return;
            }
            const isChecking = await showConfirm({title: HELD_PREFIX, description: message.slice(HELD_PREFIX.length).trim(), confirmLabel: '예약 확인하기', cancelLabel: '휴회 유지하기'});
            if (isChecking) router.push('/pt/requests');
        },
    });

    if (pausesQuery.isLoading) return <Screen title="휴회" heading="불러오는 중이에요"/>;

    if (view === 'history') {
        return (
            <Screen
                title="휴회 내역" onBack={() => setView('main')}
                badge={isPausedNow ? '휴회 중' : '이용 중'}
                heading={isPausedNow ? '휴회하고 있어요' : isLatestOver && countPaused(pauses[0].tickets) === 2 ? '두 이용권을 다시 사용할 수 있어요' : '이용권을 사용할 수 있어요'}
                description="취소된 수업은 복구되지 않으니 다시 예약해 주세요."
                footer={<>
                    <Link href="/mypage/membership" className={flowSecondaryClassName}>이용권 보기</Link>
                    <Link href="/pt" className={flowPrimaryClassName}>PT 다시 예약</Link>
                </>}
            >
                {pauses.length === 0 && <p>휴회 내역이 없어요</p>}
                {pauses.map(pause => {
                    const isRejected = pause.status === 'REJECTED';
                    const label = pause.status === 'PENDING' ? '승인 대기' : isRejected ? '신청 거절' : pause.is_released === 1 ? '조기 해제' : pause.ended_on < today ? '자동 종료' : '휴회';
                    const date = pause.released_on ?? (isRejected || pause.status === 'PENDING' ? pause.created_at.slice(0, 10) : pause.ended_on);
                    const period = pause.days > 0 ? `${monthDay(pause.started_on)} – ${monthDay(pause.ended_on)} · ${pause.days}일` : '시작한 날 해제';

                    return (
                        <FlowSection key={pause.id} title={`${monthDay(date)} · ${label}`}>
                            {pause.reject_reason && <p className="break-keep wrap-anywhere">{pause.reject_reason}</p>}
                            <FlowRow label={isRejected ? '요청한 기간' : '휴회 기간'} value={period}/>
                            {isRejected && <FlowRow label="만료일" value="변경 없음"/>}
                            {pause.tickets.length > 0 && <FlowRow label="새 만료일" value={pause.tickets.map(ticket => `${kindLabel(ticket.kind)} ${shortDate(ticket.new_ended_on)}`).join(' · ')}/>}
                        </FlowSection>
                    );
                })}
            </Screen>
        );
    }

    if (view === 'release' && isPausedNow) {
        const usedDays = countDays(approved.started_on, today) - 1;
        const returnedDays = countDays(today, approved.ended_on);
        const usedUp = limits.find(limit => limit.remaining_count === 0);

        return (
            <Screen
                title="휴회 조기 해제" onBack={() => setView('main')}
                badge={`${approved.days}일 중 ${usedDays}일 사용`}
                heading="지금 바로 이용할까요?"
                description="함께 멈춘 이용권을 동시에 다시 사용할 수 있어요."
                footer={<button type="button" onClick={() => releaseMutation.mutate()} disabled={releaseMutation.isPending} className={flowPrimaryClassName}>휴회 해제하고 바로 이용하기</button>}
            >
                <FlowSection title={`실제로 쉰 ${usedDays}일만 연장해요`}>
                    {approved.tickets.map(ticket => <PauseRow key={`${ticket.kind}-${ticket.id}`} label={ticket.name} value={ticket.partner ? '해제 후 확정' : `${shortDate(ticket.ended_on)} → ${shortDate(addDays(ticket.new_ended_on, -Math.min(returnedDays, ticket.pushed_days ?? ticket.days ?? returnedDays)))}`}/>)}
                </FlowSection>
                <FlowSection title="남은 휴회 한도">
                    <PauseRow label="돌려받는 일수" value={`${returnedDays}일`} isAccent/>
                    {limits.map(limit => <PauseRow key={`${limit.kind}-${limit.id}`} label={`${kindLabel(limit.kind)} 휴회 횟수`} value={`${limit.used_count}회 사용${limit.remaining_count === null ? '' : ` · ${limit.remaining_count}회 남음`}`}/>)}
                    <p className={subClassName}>해제해도 이번 휴회는 1회 사용한 것으로 남아요.</p>
                    {usedUp && <p className={subClassName}>일수가 남아도 {kindLabel(usedUp.kind)}의 휴회 횟수를 모두 사용해 다시 신청할 수 없어요.</p>}
                </FlowSection>
            </Screen>
        );
    }

    if (pending) {
        return (
            <Screen
                title="휴회 내역" badge="승인 대기" heading="센터에서 신청을 확인하고 있어요"
                description="승인 전에는 이용권과 PT 예약이 그대로 유지돼요."
                footer={<>
                    <Link href="/mypage/inquiry" className={flowSecondaryClassName}>센터에 문의</Link>
                    <button type="button" onClick={() => setView('history')} className={flowPrimaryClassName}>내역 확인</button>
                </>}
            >
                <FlowSection title="신청한 기간">
                    <PauseRow label={centerName ?? '휴회 기간'} value={`${monthDay(pending.started_on)} – ${monthDay(pending.ended_on)}`}/>
                    {preview?.tickets.map(ticket => <PauseRow key={`${ticket.kind}-${ticket.id}`} label={`${kindLabel(ticket.kind)} 만료 예정일`} value={`${shortDate(ticket.ended_on)} → ${shortDate(ticket.new_ended_on)}`}/>)}
                </FlowSection>
                {preview && <Cancellations title="승인되면 취소될 수업" rows={preview.cancellations}/>}
            </Screen>
        );
    }

    if (approved) {
        return (
            <Screen
                title="휴회 내역" badge={isPausedNow ? '휴회 중' : '휴회 예정'}
                heading={isPausedNow ? `${monthDay(addDays(approved.ended_on, 1))}부터 다시 이용해요` : `${monthDay(approved.started_on)}부터 휴회해요`}
                description={canEnter(membershipQuery.data, approved.tickets) ? '휴회 중에는 수업이 제한돼요.' : '휴회 중에는 출입과 수업이 제한돼요.'}
                footer={<>
                    <button type="button" onClick={() => setView('history')} className={flowSecondaryClassName}>휴회 내역</button>
                    {isPausedNow && <button type="button" onClick={() => setView('release')} className={flowPrimaryClassName}>조기 해제하기</button>}
                </>}
            >
                <FlowSection title="함께 중지한 이용권">
                    <PauseRow label="휴회 기간" value={`${monthDay(approved.started_on)} – ${monthDay(approved.ended_on)}`}/>
                    {approved.tickets.map(ticket => <PauseRow key={`${ticket.kind}-${ticket.id}`} label={`${kindLabel(ticket.kind)} 만료일`} value={`${shortDate(ticket.ended_on)} → ${shortDate(ticket.new_ended_on)}`}/>)}
                </FlowSection>
                <Cancellations title={approved.cancellations.length > 0 ? 'PT 예약이 자동 취소됐어요' : '취소된 PT 예약'} rows={approved.cancellations} isDone/>
            </Screen>
        );
    }

    if (view === 'confirm') {
        return (
            <Screen
                title="휴회 신청" onBack={() => setView('main')} badge="신청 전 확인"
                heading={countPaused(preview?.tickets) === 1 ? '이용권을 멈출까요?' : countPaused(preview?.tickets) === 2 ? '두 이용권을 함께 멈출까요?' : '이용권을 함께 멈출까요?'}
                description={`${monthDay(startedOn)} – ${monthDay(endedOn)} · ${countDays(startedOn, endedOn)}일 동안`}
                footer={<>
                    <button type="button" onClick={() => setView('main')} className={flowSecondaryClassName}>기간 변경</button>
                    <button type="button" onClick={() => storeMutation.mutate()} disabled={!preview || preview.rejected_message !== null || storeMutation.isPending} className={flowPrimaryClassName}>휴회 신청</button>
                </>}
            >
                {preview?.rejected_message && <p role="alert" className="font-semibold text-[#E25241]">{preview.rejected_message}</p>}
                {preview && <>
                    <FlowSection title="만료일 변경 예정">
                        {preview.tickets.map(ticket => <PauseRow key={`${ticket.kind}-${ticket.id}`} label={ticket.name} value={`${shortDate(ticket.ended_on)} → ${shortDate(ticket.new_ended_on)}`}/>)}
                    </FlowSection>
                    <Cancellations title={`승인 시 취소될 PT ${preview.cancellations.length}건`} rows={preview.cancellations} isPreview/>
                    <FlowSection title="휴회 기간에는">
                        <p>{canEnter(membershipQuery.data, preview.tickets) ? '수업을 받을 수 없어요.' : '센터에 입장하거나 수업을 받을 수 없어요.'}</p>
                        <p>승인 전까지는 이용권이 유지돼요.</p>
                    </FlowSection>
                </>}
            </Screen>
        );
    }

    const blocked = limits.find(isBlocked);

    if (limits.length === 0 || blocked) {
        const reason = !blocked ? '휴회할 수 있는 이용권이 없어요.'
            : blocked.is_allowed !== 1 ? `${blocked.name} 상품은 휴회할 수 없어요.`
            : blocked.remaining_count === 0 ? `${kindLabel(blocked.kind)} 휴회 횟수 ${blocked.used_count}회를 모두 사용했어요.`
            : `${kindLabel(blocked.kind)} 휴회 일수를 모두 사용했어요.`;
        const leftDays = blocked?.is_allowed === 1 && blocked.remaining_count === 0 && blocked.remaining_days > 0 ? blocked.remaining_days : null;

        return (
            <Screen
                title="휴회 신청" heading="지금은 휴회할 수 없어요" description={reason}
                footer={<>
                    <Link href="/mypage/inquiry" className={flowSecondaryClassName}>센터 문의</Link>
                    <Link href="/mypage/membership" className={flowPrimaryClassName}>이용권 보기</Link>
                </>}
            >
                {pauses.length > 0 && <button type="button" onClick={() => setView('history')} className="relative self-start underline touch-target">휴회 내역</button>}
                <StateModal
                    isOpen={!isNoticeClosed} onClose={() => setIsNoticeClosed(true)} title="지금은 휴회할 수 없어요"
                    cancelLabel="센터 문의" onCancel={() => router.push('/mypage/inquiry')}
                    confirmLabel="이용권 보기" onConfirm={() => router.push('/mypage/membership')}
                >
                    {reason}
                    {leftDays !== null && <><br/>남은 {leftDays}일은 따로 신청할 수 없어요.</>}
                </StateModal>
            </Screen>
        );
    }

    const maxDays = getMaxDays(limits);
    const hasPeriod = endedOn !== '' && startedOn >= today && startedOn <= endedOn;

    return (
        <Screen
            title="휴회 신청" badge={centerName}
            heading={maxDays === null ? '원하는 기간만큼 쉴 수 있어요' : `최대 ${maxDays}일 동안 쉴 수 있어요`}
            description="회원권을 휴회하면 기간형 PT도 함께 멈춰요. PT만 따로 휴회할 수는 없어요."
            footer={<button type="button" onClick={() => setView('confirm')} disabled={!hasPeriod} className={flowPrimaryClassName}>휴회 일정 확인하기</button>}
        >
            <FlowSection title="이용권별 남은 한도">
                <div className="grid grid-cols-2 gap-[8px]">
                    {limits.map(limit => (
                        <div key={`${limit.kind}-${limit.id}`} className="min-w-0 rounded-[12px] bg-[var(--prot-color-supporting-fafbfd)] p-[10px] dark:bg-[var(--prot-dark-background-secondary)]">
                            <p className="truncate font-bold">{limit.name}</p>
                            <p>{countLabel(limit)} · {limit.max_days === null ? '기간 제한 없음' : `최대 ${limit.max_days}일`}</p>
                        </div>
                    ))}
                </div>
                <div className="mt-[8px]">
                    {limits.map(limit => <PauseRow key={`${limit.kind}-${limit.id}`} label={`${kindLabel(limit.kind)} 누적 잔여`} value={daysLabel(limit.remaining_days)}/>)}
                </div>
            </FlowSection>
            <FlowSection title="휴회 기간 선택">
                <DateRow label="시작일" value={startedOn} today={today} min={today} onChange={setStartedOn}/>
                <DateRow label="종료일" value={endedOn} today={today} min={startedOn} onChange={setEndedOn}/>
                <PauseRow label="신청 기간" value={hasPeriod ? `${countDays(startedOn, endedOn)}일` : '-'}/>
                <p className={subClassName}>오늘부터 신청할 수 있어요. 이용권 가운데 더 짧은 한도를 적용해요.</p>
            </FlowSection>
            {pauses.length > 0 && <button type="button" onClick={() => setView('history')} className="relative self-start underline touch-target">휴회 내역</button>}
        </Screen>
    );
}
