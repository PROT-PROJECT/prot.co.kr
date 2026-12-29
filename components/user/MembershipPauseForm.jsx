'use client';

import {useEffect, useState} from "react";
import Link from "next/link";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import BackButton from "@/components/app/BackButton";
import DateInput from "@/components/app/DateInput";
import {PauseBox, PauseRow} from "@/components/app/PauseParts";
import useCurrentMembershipQuery from "@/hooks/useCurrentMembershipQuery";
import membershipPausesApi from "@/lib/api/membershipPausesApi";
import {pushOverlayClose} from "@/lib/util/overlayStack";
import {addDays, countDays, daysLabel, countLabel, getMaxDays, isBlocked, kindLabel, monthDay, shortDate, todayText} from "@/lib/util/pause";

/*
 * 회원의 이용권 휴회 (Figma '회원 / 동시 휴회와 조기 해제' 2186:50582 ~ 2186:50890, '휴회 / 한도 소진' 2186:65125)
 * 신청 가능 한도 → 만료일과 취소될 수업 → 승인 대기 → 휴회 중 → 조기 해제 확인 → 재개 및 처리 이력
 */
const pausesQueryKey = ['membership-pauses'];

const primaryClassName = 'flex h-[48px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full bg-[var(--prot-color-brand-primary)] font-bold text-white disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)]';
const secondaryClassName = 'flex h-[48px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full border border-[var(--prot-color-supporting-0f172a-alpha-7)] font-bold dark:border-[var(--prot-dark-border-default)]';
const inputClassName = 'h-[40px] rounded-[10px] bg-transparent text-right font-bold text-[#E25241]';
const subClassName = 'mt-[4px] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

function Screen({title, onBack = null, badge, heading, description, footer, children}) {
    return (
        <div className="pb-[120px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[8.33px]">
                <BackButton fallbackHref="/mypage/membership" onBack={onBack} className="mt-[1.67px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]">{title}</h1>
            </header>

            <main className="mt-[20px] flex flex-col gap-[16px] px-[20px]">
                <div>
                    {badge && <span className="inline-block rounded-full border border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[10px] py-[2px] font-bold text-[length:var(--prot-caption-fontsize)] dark:border-[var(--prot-dark-border-default)]">{badge}</span>}
                    <h2 className="mt-[8px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)]">{heading}</h2>
                    <p className={subClassName}>{description}</p>
                </div>
                {children}
            </main>

            {footer && <div className="fixed inset-x-0 bottom-0 mx-auto flex max-w-[var(--app-max-width)] gap-[8px] bg-[var(--prot-color-surface-default)] px-[20px] pt-[12px] pb-[calc(16px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-main)]">{footer}</div>}
        </div>
    );
}

function Cancellations({title, rows, isDone = false}) {
    return (
        <PauseBox title={title}>
            {rows.length === 0 && <p>취소될 PT 예약이 없어요</p>}
            {rows.map(row => (
                <PauseRow key={row.scheduled_started_at} label={`${monthDay(row.scheduled_started_at)} ${row.scheduled_started_at.slice(11, 16)}`} value={`${row.trainer_name} 트레이너`}/>
            ))}
            {isDone && rows.length > 0 && <p className={subClassName}>휴회를 조기에 해제해도 예약은 복구되지 않아요. <Link href="/trainers" className="underline">다시 예약하기</Link></p>}
        </PauseBox>
    );
}

export default function MembershipPauseForm() {
    const queryClient = useQueryClient();
    const [view, setView] = useState('main');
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
    });

    if (pausesQuery.isLoading) return <Screen title="휴회" heading="불러오는 중이에요"/>;

    if (view === 'history') {
        return (
            <Screen
                title="휴회 내역" onBack={() => setView('main')}
                badge={isPausedNow ? '휴회 중' : '이용 중'}
                heading={isPausedNow ? '휴회하고 있어요' : '이용권을 사용할 수 있어요'}
                description="취소된 수업은 복구되지 않으니 다시 예약해 주세요."
                footer={<>
                    <Link href="/mypage/membership" className={secondaryClassName}>이용권 보기</Link>
                    <Link href="/pt" className={primaryClassName}>PT 다시 예약</Link>
                </>}
            >
                {pauses.length === 0 && <p>휴회 내역이 없어요</p>}
                {pauses.map(pause => {
                    const isRejected = pause.status === 'REJECTED';
                    const label = pause.status === 'PENDING' ? '승인 대기' : isRejected ? '신청 거절' : pause.is_released === 1 ? '조기 해제' : pause.ended_on < today ? '자동 종료' : '휴회';
                    const date = pause.released_on ?? (isRejected || pause.status === 'PENDING' ? pause.created_at.slice(0, 10) : pause.ended_on);

                    return (
                        <PauseBox key={pause.id} title={`${monthDay(date)} · ${label}`}>
                            <PauseRow label={isRejected ? '요청한 기간' : '휴회 기간'} value={pause.days > 0 ? `${shortDate(pause.started_on)} – ${shortDate(pause.ended_on)} · ${pause.days}일` : '시작한 날 해제'}/>
                            {pause.reject_reason && <PauseRow label="거절 사유" value={pause.reject_reason}/>}
                            {pause.tickets.map(ticket => <PauseRow key={`${ticket.kind}-${ticket.id}`} label={`${kindLabel(ticket.kind)} 새 만료일`} value={shortDate(ticket.new_ended_on)}/>)}
                        </PauseBox>
                    );
                })}
            </Screen>
        );
    }

    if (view === 'release' && isPausedNow) {
        const usedDays = countDays(approved.started_on, today) - 1;
        const returnedDays = countDays(today, approved.ended_on);

        return (
            <Screen
                title="휴회 조기 해제" onBack={() => setView('main')}
                badge={`${approved.days}일 중 ${usedDays}일 사용`}
                heading="지금 바로 이용할까요?"
                description="함께 멈춘 이용권을 동시에 다시 사용할 수 있어요."
                footer={<button type="button" onClick={() => releaseMutation.mutate()} disabled={releaseMutation.isPending} className={primaryClassName}>휴회 해제하고 바로 이용하기</button>}
            >
                <PauseBox title={`실제로 쉰 ${usedDays}일만 연장해요`}>
                    {approved.tickets.map(ticket => <PauseRow key={`${ticket.kind}-${ticket.id}`} label={ticket.name} value={`${shortDate(ticket.new_ended_on)} → ${shortDate(addDays(ticket.new_ended_on, -returnedDays))}`}/>)}
                </PauseBox>
                <PauseBox title="남은 휴회 한도">
                    <PauseRow label="돌려받는 일수" value={`${returnedDays}일`} isAccent/>
                    {limits.map(limit => <PauseRow key={`${limit.kind}-${limit.id}`} label={`${kindLabel(limit.kind)} 휴회 횟수`} value={`${limit.used_count}회 사용${limit.remaining_count === null ? '' : ` · ${limit.remaining_count}회 남음`}`}/>)}
                    <p className={subClassName}>해제해도 이번 휴회는 1회 사용한 것으로 남아요.</p>
                </PauseBox>
            </Screen>
        );
    }

    if (pending) {
        return (
            <Screen
                title="휴회 내역" badge="승인 대기" heading="센터에서 신청을 확인하고 있어요"
                description="승인 전에는 이용권과 PT 예약이 그대로 유지돼요."
                footer={<>
                    <Link href="/mypage/inquiry" className={secondaryClassName}>센터에 문의</Link>
                    <button type="button" onClick={() => setView('history')} className={primaryClassName}>내역 확인</button>
                </>}
            >
                <PauseBox title="신청한 기간">
                    <PauseRow label={centerName ?? '휴회 기간'} value={`${monthDay(pending.started_on)} – ${monthDay(pending.ended_on)}`}/>
                    {preview?.tickets.map(ticket => <PauseRow key={`${ticket.kind}-${ticket.id}`} label={`${kindLabel(ticket.kind)} 만료 예정일`} value={`${shortDate(ticket.ended_on)} → ${shortDate(ticket.new_ended_on)}`}/>)}
                </PauseBox>
                {preview && <Cancellations title="승인되면 취소될 수업" rows={preview.cancellations}/>}
            </Screen>
        );
    }

    if (approved) {
        return (
            <Screen
                title="휴회 내역" badge={isPausedNow ? '휴회 중' : '휴회 예정'}
                heading={isPausedNow ? `${monthDay(addDays(approved.ended_on, 1))}부터 다시 이용해요` : `${monthDay(approved.started_on)}부터 휴회해요`}
                description="휴회 중에는 출입과 수업이 제한돼요."
                footer={<>
                    <button type="button" onClick={() => setView('history')} className={secondaryClassName}>휴회 내역</button>
                    {isPausedNow && <button type="button" onClick={() => setView('release')} className={primaryClassName}>조기 해제하기</button>}
                </>}
            >
                <PauseBox title="함께 중지한 이용권">
                    <PauseRow label="휴회 기간" value={`${monthDay(approved.started_on)} – ${monthDay(approved.ended_on)}`}/>
                    {approved.tickets.map(ticket => <PauseRow key={`${ticket.kind}-${ticket.id}`} label={`${kindLabel(ticket.kind)} 만료일`} value={`${shortDate(ticket.ended_on)} → ${shortDate(ticket.new_ended_on)}`}/>)}
                </PauseBox>
                <Cancellations title={approved.cancellations.length > 0 ? 'PT 예약이 자동 취소됐어요' : '취소된 PT 예약'} rows={approved.cancellations} isDone/>
            </Screen>
        );
    }

    if (view === 'confirm') {
        return (
            <Screen
                title="휴회 신청" onBack={() => setView('main')} badge="신청 전 확인"
                heading={preview?.tickets.length === 1 ? '이용권을 멈출까요?' : '이용권을 함께 멈출까요?'}
                description={`${monthDay(startedOn)} – ${monthDay(endedOn)} · ${countDays(startedOn, endedOn)}일 동안`}
                footer={<>
                    <button type="button" onClick={() => setView('main')} className={secondaryClassName}>기간 변경</button>
                    <button type="button" onClick={() => storeMutation.mutate()} disabled={!preview || preview.rejected_message !== null || storeMutation.isPending} className={primaryClassName}>휴회 신청</button>
                </>}
            >
                {preview?.rejected_message && <p role="alert" className="font-semibold text-[#E25241]">{preview.rejected_message}</p>}
                {preview && <>
                    <PauseBox title="만료일 변경 예정">
                        {preview.tickets.map(ticket => <PauseRow key={`${ticket.kind}-${ticket.id}`} label={ticket.name} value={`${shortDate(ticket.ended_on)} → ${shortDate(ticket.new_ended_on)}`}/>)}
                    </PauseBox>
                    <Cancellations title={`승인 시 취소될 PT ${preview.cancellations.length}건`} rows={preview.cancellations}/>
                    <PauseBox title="휴회 기간에는">
                        <p>센터에 입장하거나 수업을 받을 수 없어요.</p>
                        <p>승인 전까지는 이용권이 유지돼요.</p>
                    </PauseBox>
                </>}
            </Screen>
        );
    }

    const blocked = limits.find(isBlocked);

    if (limits.length === 0 || blocked) {
        const reason = !blocked ? '휴회할 수 있는 이용권이 없어요.'
            : blocked.is_allowed !== 1 ? `${blocked.name} 상품은 휴회할 수 없어요.`
            : blocked.remaining_count === 0 ? `${kindLabel(blocked.kind)} 휴회 횟수를 모두 사용했어요.`
            : `${kindLabel(blocked.kind)} 휴회 일수를 모두 사용했어요.`;

        return (
            <Screen
                title="휴회 신청" heading="지금은 휴회할 수 없어요" description={reason}
                footer={<>
                    <Link href="/mypage/inquiry" className={secondaryClassName}>센터 문의</Link>
                    <Link href="/mypage/membership" className={primaryClassName}>이용권 보기</Link>
                </>}
            >
                {pauses.length > 0 && <button type="button" onClick={() => setView('history')} className="relative self-start underline touch-target">휴회 내역</button>}
            </Screen>
        );
    }

    const maxDays = getMaxDays(limits);
    const hasPeriod = endedOn !== '' && startedOn >= today && startedOn <= endedOn;

    return (
        <Screen
            title="휴회 신청" badge={centerName}
            heading={maxDays === null ? '원하는 기간만큼 쉴 수 있어요' : `최대 ${maxDays}일 동안 쉴 수 있어요`}
            description="같은 헬스장의 회원권과 PT는 함께 휴회해요."
            footer={<button type="button" onClick={() => setView('confirm')} disabled={!hasPeriod} className={primaryClassName}>휴회 일정 확인하기</button>}
        >
            <PauseBox title="이용권별 남은 한도">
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
            </PauseBox>
            <PauseBox title="휴회 기간 선택">
                <label className="flex items-center justify-between">시작일<DateInput type="date" min={today} value={startedOn} onChange={event => setStartedOn(event.target.value)} hint="날짜 선택" hintClassName="right-0" className={inputClassName}/></label>
                <label className="flex items-center justify-between">종료일<DateInput type="date" min={startedOn} value={endedOn} onChange={event => setEndedOn(event.target.value)} hint="날짜 선택" hintClassName="right-0" className={inputClassName}/></label>
                <PauseRow label="신청 기간" value={hasPeriod ? `${countDays(startedOn, endedOn)}일` : '-'}/>
                <p className={subClassName}>오늘부터 신청할 수 있어요. 이용권 가운데 더 짧은 한도를 적용해요.</p>
            </PauseBox>
            {pauses.length > 0 && <button type="button" onClick={() => setView('history')} className="relative self-start underline touch-target">휴회 내역</button>}
        </Screen>
    );
}
