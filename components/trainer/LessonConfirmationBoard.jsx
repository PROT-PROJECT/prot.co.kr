'use client';

import {useEffect, useRef, useState} from "react";
import {useRouter, useSearchParams} from "next/navigation";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import TitledBottomSheet from "@/components/trainer/TitledBottomSheet";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import {
    bodySmallClassName,
    primaryTextClassName,
    recordCardClassName,
    recordPrimaryButtonClassName,
    recordSecondaryButtonClassName,
    secondaryTextClassName,
} from "@/components/trainer/LessonRecordParts";
import {LessonStatus} from "@/enums/statuses";
import {PtCancelPolicy} from "@/enums/types";
import {trainerLessonQueryKey} from "@/hooks/useTrainerLessonQuery";
import trainerLessonConfirmationsApi from "@/lib/api/trainer/trainerLessonConfirmationsApi";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {formatBookingTimeRange, formatCancelPolicy, formatMonthDay, formatMonthDayWeekday, formatTime} from "@/lib/util/utils";

// 수업 확인 현황 (Figma 수업 확인 현황). 행을 누르면 상태별 창을 연다 (Figma 16 수업 확인, 노쇼, 회차 복구, 24 기한 후 취소, 센터 확인 결과)
// 마감 뒤 취소, 노쇼로 차감한 수업은 사유를 남기고 회차를 복구한다. ?lesson_id= 로 들어오면 그 수업의 차감 내역을 연다
const confirmStatusLabels = {PENDING: '확인 대기', CONFIRMED: '회원 확인', DISPUTED: '정산 보류', AUTO_CONFIRMED: '자동 완료'};

// 센터가 미진행으로 처리한 수업 모양. 지금 서버는 그때 확인 상태를 지워 목록에 오지 않는다 (서버가 판정 결과를 남기면 보인다)
const isRejectedByCenter = lesson => lesson.member_confirm_status === 'DISPUTED' && lesson.status === LessonStatus.CANCELED;

const getStatusLabel = lesson => {
    if (lesson.restored_at !== null) return '회차 복구';
    if (lesson.is_late_canceled === 1) return lesson.is_no_show === 1 ? '노쇼' : '마감 뒤 취소';
    if (isRejectedByCenter(lesson)) return '미수강 확인';
    return confirmStatusLabels[lesson.member_confirm_status];
};

// 일지를 아직 보내지 않은 확인 대기(마감 시각 없음)는 열 창이 없다
const isOpenable = lesson => lesson.restored_at === null && (lesson.is_late_canceled === 1 || lesson.member_confirm_status === 'DISPUTED'
    || (lesson.member_confirm_status === 'PENDING' && Boolean(lesson.member_confirm_due_at)));

const getCancelRuleLabel = center => {
    if (!center?.booking_cancel_policy) return '-';
    if (center.booking_cancel_policy === PtCancelPolicy.HOURS_BEFORE) return `수업 ${center.booking_cancel_hours}시간 전까지`;
    return formatCancelPolicy(center.booking_cancel_policy, center.booking_cancel_hours);
};

const formatLessonLine = lesson => `${lesson.center_user.name} 회원 · ${formatMonthDay(lesson.scheduled_started_at)} ${formatBookingTimeRange(lesson)}`;
const formatDateAndTime = date => (date ? `${formatMonthDay(date)} ${formatTime(date)}` : '-');

const brandTextClassName = 'text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]';
const sheetButtonRowClassName = 'flex gap-[8px] px-[22px] pt-[16px] pb-[22px]';

// 시트 안 카드: 윗줄 왼쪽 label, 오른쪽 value, 아랫줄 description
function InfoCard({label, value, valueClassName = primaryTextClassName, description}) {
    return (
        <div className={`flex flex-col gap-[6px] ${recordCardClassName} ${bodySmallClassName}`}>
            <div className="flex items-center justify-between gap-[12px]">
                <p className={`font-medium ${secondaryTextClassName}`}>{label}</p>
                <p className={`flex-none font-bold ${valueClassName}`}>{value}</p>
            </div>
            <p className={`font-normal ${secondaryTextClassName}`}>{description}</p>
        </div>
    );
}

export default function LessonConfirmationBoard() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const linkedLessonId = Number(useSearchParams().get('lesson_id'));
    const {openDialog, dialogProps} = useTrainerDialog();
    const [lesson, setLesson] = useState(null);
    // 'detail' 차감 내역, 'restore' 회차 복구, 'result' 센터 확인 결과
    const [sheet, setSheet] = useState(null);
    const [reason, setReason] = useState('');
    const reasonRef = useRef(null);
    const isLinkOpenedRef = useRef(false);
    // 늦게 온 응답이 그사이 연 창을 덮거나 화면을 떠난 뒤 뜨지 않게, 창을 열 때마다와 떠날 때 번호를 올린다
    const turnRef = useRef(0);
    useEffect(() => () => {
        turnRef.current += 1;
    }, []);

    const {data: lessons, isFetching} = useQuery({
        queryKey: ['trainer', 'lesson-confirmations'],
        queryFn: () => trainerLessonConfirmationsApi.index().then(response => response.data.data),
    });

    const openSheet = (name, nextLesson) => {
        turnRef.current += 1;
        setLesson(nextLesson);
        setReason('');
        setSheet(name);
    };

    useEffect(() => {
        // 다시 받기 전의 목록에는 방금 처리한 수업이 차감 전 값이라 받은 뒤에 연다
        if (isLinkOpenedRef.current || lessons === undefined || isFetching) return;
        isLinkOpenedRef.current = true;
        const linked = lessons.find(item => item.id === linkedLessonId);
        if (linked) {
            if (linked.is_late_canceled === 1) openSheet('detail', linked);
            return;
        }
        if (!linkedLessonId) return;
        // 현황 목록(최근 것부터 일부)에 없는 지난 수업은 따로 받아 연다
        const turn = turnRef.current;
        trainerLessonsApi.show(linkedLessonId, {skipAlert: true, skipErrorPage: true}).then(({data}) => {
            if (turn === turnRef.current && data.data.is_late_canceled === 1) openSheet('detail', data.data);
        }, () => {});
    }, [lessons, isFetching, linkedLessonId]);

    const restoreMutation = useMutation({
        // 붙잡아 둔 요청이 나중에 그때 열린 다른 수업을 복구하지 않게, 바로 보내고 누른 순간의 값만 쓴다
        networkMode: 'always',
        mutationFn: ({target, reason}) => trainerLessonConfirmationsApi.restore(target.id, {reason}).then(response => response.data.data),
        onSuccess: (restoredLesson, {target}) => {
            queryClient.invalidateQueries({queryKey: ['trainer']});
            if (lesson?.id === target.id) setSheet(null);
            openDialog({
                title: '1회를 복구했어요',
                // 트레이너 응답으로는 앱 연결 여부를 알 수 없어 알림을 보냈다고 단정하지 않는다
                description: `${target.center_user.name} 회원 · 남은 PT ${restoredLesson.pt_ticket?.remaining_count ?? '-'}회\n마감 전이면 정산에서도 빠져요.\n앱을 쓰는 회원에게는 복구 알림이 가요.`,
                confirmLabel: '수업 확인 현황',
                cancelLabel: '정산 내역 보기',
                onCancel: () => router.push('/trainer/mypage/settlement'),
            });
        },
    });

    const submitRestore = () => {
        if (reason.trim() !== '') return restoreMutation.mutate({target: lesson, reason: reason.trim()});
        openDialog({
            title: '복구 사유를 입력해 주세요',
            description: '회원과 센터에서 기록을 확인할 수 있도록\n복구하는 이유를 남겨 주세요.',
            confirmLabel: '사유 입력하기',
            // 창이 닫히며 누르기 전 자리로 초점을 돌려놓은 뒤에 입력칸으로 옮긴다
            onConfirm: () => setTimeout(() => reasonRef.current?.focus(), 300),
            cancelLabel: '취소',
            onCancel: () => setSheet(null),
        });
    };

    const openConfirmState = (description, title) => openDialog({
        title,
        description,
        confirmLabel: '확인',
        cancelLabel: '정산 내역 보기',
        onCancel: () => router.push('/trainer/mypage/settlement'),
    });

    const openLesson = async item => {
        const turn = ++turnRef.current;
        if (item.is_late_canceled === 1) return openSheet('detail', item);
        if (isRejectedByCenter(item)) return openSheet('result', item);
        if (item.member_confirm_status === 'DISPUTED') {
            return openConfirmState(`${item.center_user.name} 회원이 수업을 받지 않았다고 답했어요.\n센터가 확인할 때까지 회차 차감과\n정산을 보류해요.`, '센터에서 확인 중이에요');
        }
        // 일지를 보낸 시각은 목록에 없어 수업 상세에서 읽는다. 받지 못하면 '-' 다
        const detail = await queryClient.fetchQuery({
            queryKey: trainerLessonQueryKey(item.id),
            // 못 받아도 창은 '-' 로 열리니 오류 화면, 알림을 띄우지 않는다
            queryFn: () => trainerLessonsApi.show(item.id, {skipAlert: true, skipErrorPage: true}).then(response => response.data.data),
        }).catch(() => null);
        if (turn !== turnRef.current) return;
        openConfirmState(`${item.center_user.name} 회원 · ${formatDateAndTime(detail?.journal?.written_at)} 일지 전달\n${formatDateAndTime(item.member_confirm_due_at)}까지 응답이 없으면\n수업이 자동 완료되고 1회가 차감돼요.`, '회원 확인을 기다리고 있어요');
    };

    const remaining = lesson?.pt_ticket?.remaining_count;
    const isNoShow = lesson?.is_no_show === 1;
    // 차감 당시 남은 횟수는 서버에 없다 (remaining 은 지금 값)
    const currentCountLabel = `지금 남은 PT ${remaining ?? '-'}회`;
    const restoredCountLabel = `남은 PT ${remaining ?? '-'}회 → ${remaining === undefined ? '-' : remaining + 1}회`;

    return (
        <>
            {lessons !== undefined && lessons.length === 0 && <EmptyNotice className="mx-[19px] mt-[24px]">확인할 수업이 없어요</EmptyNotice>}
            <ul className="mt-[16px] flex flex-col gap-[8px] px-[19px]">
                {(lessons ?? []).map(item => (
                    <li key={item.id} className="rounded-[18px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <button type="button" disabled={!isOpenable(item)} onClick={() => openLesson(item)} className="block w-full cursor-pointer text-left disabled:cursor-default">
                            <span className="flex items-start justify-between gap-[12px]">
                                <span className={`min-w-0 font-bold wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{`${item.center_user.name} 회원`}</span>
                                <span className={`flex-none font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>{getStatusLabel(item)}</span>
                            </span>
                            <span className={`mt-[2px] block ${bodySmallClassName} ${secondaryTextClassName}`}>{`${formatMonthDayWeekday(item.scheduled_started_at)} ${formatBookingTimeRange(item)}`}</span>
                            {item.restore_reason !== null && <span className={`mt-[4px] block wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{`복구 사유: ${item.restore_reason}`}</span>}
                        </button>
                        {item.is_restorable === 1 && (
                            <button type="button" onClick={() => openSheet('restore', item)} className={`mt-[10px] !h-[40px] w-full ${recordSecondaryButtonClassName}`}>회차 복구</button>
                        )}
                    </li>
                ))}
            </ul>

            <TitledBottomSheet isOpen={sheet === 'detail'} onClose={() => setSheet(null)} title={isNoShow ? '노쇼 처리 내역' : '기한 후 취소'} description={lesson === null ? '' : formatLessonLine(lesson)}>
                <div className="flex flex-col gap-[10px] px-[22px] pt-[19px]">
                    {isNoShow ? (
                        <>
                            <InfoCard label={currentCountLabel} value="1회 차감" description={`사전 연락 없음 · ${getCancelRuleLabel(lesson?.center)} 취소 가능`}/>
                            {/* 수업 한 번의 정산 금액은 서버가 알려 주지 않는다 */}
                            <p className={`font-normal whitespace-pre-line ${bodySmallClassName} ${secondaryTextClassName}`}>{'1회 차감으로 정상 수업료 100%인 -원을 받아요.\n마감 전에 복구하면 수업료는 0원이에요.'}</p>
                        </>
                    ) : (
                        <>
                            {/* 이 예약에 적용된 규정은 서버가 알려 주지 않아 지금 센터 규정을 쓰지 않는다 */}
                            <InfoCard label="사전 연락 있음" value="취소 기한 경과" description="- 취소 가능 · - 연락"/>
                            <InfoCard label={currentCountLabel} value="1회 차감" valueClassName={brandTextClassName} description="정상 수업료 100% · -원 반영"/>
                        </>
                    )}
                </div>
                <div className={sheetButtonRowClassName}>
                    <button type="button" disabled={lesson?.is_restorable !== 1} onClick={() => setSheet('restore')} className={`${recordPrimaryButtonClassName} disabled:opacity-40`}>1회 복구</button>
                </div>
            </TitledBottomSheet>

            <TitledBottomSheet isOpen={sheet === 'restore'} onClose={() => setSheet(null)} title="회차 복구" description={lesson === null ? '' : `${lesson.center_user.name} 회원 · ${restoredCountLabel}`}>
                <div className="flex flex-col gap-[10px] px-[22px] pt-[19px]">
                    <div className={`flex flex-col gap-[8px] ${recordCardClassName}`}>
                        <label htmlFor="restore-reason" className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>복구 사유 (필수)</label>
                        <textarea ref={reasonRef} id="restore-reason" value={reason} maxLength={200} rows={2} placeholder="복구 사유를 입력해 주세요." onChange={event => setReason(event.target.value)} className={`w-full resize-none bg-transparent outline-none select-text ${bodySmallClassName} ${primaryTextClassName} placeholder:text-[color:var(--prot-color-text-secondary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}/>
                    </div>
                    <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{`센터에 복구 사유를 기록하고 앱을 쓰는 회원에게는 알려드려요. 마감 전이면 ${isNoShow ? '노쇼 ' : ''}정산 기록도 함께 취소돼요.`}</p>
                </div>
                <div className={sheetButtonRowClassName}>
                    <button type="button" onClick={submitRestore} disabled={restoreMutation.isPending} className={recordPrimaryButtonClassName}>1회 복구하기</button>
                </div>
            </TitledBottomSheet>

            <TitledBottomSheet isOpen={sheet === 'result'} onClose={() => setSheet(null)} title="센터 확인 결과" description={lesson === null ? '' : formatLessonLine(lesson)}>
                <div className="flex flex-col gap-[10px] px-[22px] pt-[19px]">
                    {/* 회원이 답한 시각과 센터가 확인한 시각은 서버가 알려 주지 않는다 */}
                    <InfoCard label="회원 응답" value="미수강 접수" description="- · 차감·정산 보류"/>
                    <InfoCard label="센터 검토" value="미수강 확인" description="- · 수업 미진행으로 확인했어요."/>
                    <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>회차를 차감하지 않았어요. 해당 수업의 정산액은 0원이에요.</p>
                </div>
                <div className={sheetButtonRowClassName}>
                    {/* 트레이너가 센터에 문의하는 기능은 아직 없다 */}
                    <button type="button" disabled className={`w-[108px] disabled:opacity-40 ${recordSecondaryButtonClassName}`}>센터 문의</button>
                    <button type="button" onClick={() => setSheet(null)} className={recordPrimaryButtonClassName}>처리 내역 보기</button>
                </div>
            </TitledBottomSheet>

            <TrainerDialog {...dialogProps}/>
        </>
    );
}
