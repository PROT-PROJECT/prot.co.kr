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
import {LessonRecordStatus, PtCancelPolicy} from "@/enums/types";
import useAuth from "@/hooks/useAuth";
import {trainerLessonQueryKey} from "@/hooks/useTrainerLessonQuery";
import trainerLessonConfirmationsApi from "@/lib/api/trainer/trainerLessonConfirmationsApi";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {formatBookingTimeRange, formatCancelPolicy, formatMonthDay, formatTime} from "@/lib/util/utils";

// 수업 확인 현황 (Figma 1876:29723, 내 PT 정산의 버튼으로 들어온다). 행을 누르면 상태별 창이나 일지 화면을 연다 (Figma 16 수업 확인, 노쇼, 회차 복구, 24 기한 후 취소, 센터 확인 결과)
// 진행 확인이 필요한 지난 수업은 지난 수업 기록(GET /api/trainer/lesson-records)에서 가져와 함께 보여 준다
// 마감 뒤 취소, 노쇼로 차감한 수업은 사유를 남기고 회차를 복구한다. ?lesson_id= 로 들어오면 그 수업의 차감 내역을 연다
const confirmStatusLabels = {PENDING: '확인 대기', CONFIRMED: '회원 확인', DISPUTED: '센터 확인 중', AUTO_CONFIRMED: '자동 완료'};

// 센터가 미진행으로 처리한 수업 모양. 지금 서버는 그때 확인 상태를 지워 목록에 오지 않는다 (서버가 판정 결과를 남기면 보인다)
const isRejectedByCenter = lesson => lesson.member_confirm_status === 'DISPUTED' && lesson.status === LessonStatus.CANCELED;

// 예약 시간이 지나도록 시작하지 않은 수업 (지난 수업 기록의 진행 확인 필요)
const isMissed = lesson => lesson.record_status === LessonRecordStatus.UNCONFIRMED;
// 끝냈지만 일지를 보내지 않아 자동 완료 시각이 없는 수업
const isUnsent = lesson => lesson.restored_at === null && lesson.is_late_canceled !== 1 && lesson.member_confirm_status === 'PENDING' && !lesson.member_confirm_due_at;

const getStatusLabel = lesson => {
    if (isMissed(lesson)) return '진행 확인 필요';
    if (lesson.restored_at !== null) return '회차 복구';
    if (lesson.is_late_canceled === 1) return lesson.is_no_show === 1 ? '노쇼' : '기한 후 취소';
    if (isRejectedByCenter(lesson)) return '미수강 확인';
    if (isUnsent(lesson)) return '전달 대기';
    return confirmStatusLabels[lesson.member_confirm_status];
};

// 카드 아랫줄. 수업별 정산 금액은 서버가 알려 주지 않아 '-' 다
const getCardDetail = lesson => {
    if (isMissed(lesson)) return `${formatBookingTimeRange(lesson)} · 수업 일지 작성 또는 노쇼 처리`;
    if (lesson.restored_at !== null) return `회차 복구 · ${lesson.restore_reason ?? '-'}`;
    if (lesson.is_late_canceled === 1) return `${formatBookingTimeRange(lesson)} · 1회 차감`;
    if (isRejectedByCenter(lesson)) return '수업 미진행 · 차감 없음';
    if (isUnsent(lesson)) return '일지를 아직 보내지 않았어요 · 보내기 ›';
    if (lesson.member_confirm_status === 'PENDING') return `${formatDateAndTime(lesson.member_confirm_due_at)} 자동 완료 예정`;
    if (lesson.member_confirm_status === 'DISPUTED') return '미수강 접수 · 차감 및 정산 보류';
    return `${lesson.pt_ticket?.name ?? 'PT'} · 정산 반영 -원`;
};

// 마감 전 수업은 바로 복구하고, 마감한 수업은 대표에게 요청한다
const canRestore = lesson => lesson?.is_restorable === 1 || lesson?.can_request_restore === 1;

const getRestoreRequestNotice = lesson => {
    if (lesson.restore_request?.status === 'PENDING') return '회차 복구를 요청했어요 · 센터 승인 대기 중';
    if (lesson.restore_request?.status === 'REJECTED') return `회차 복구 요청이 반려됐어요${lesson.restore_request.reject_reason ? ` · ${lesson.restore_request.reject_reason}` : ''}`;
    return null;
};

const isOpenable = lesson => isMissed(lesson) || (lesson.restored_at === null && (lesson.is_late_canceled === 1 || lesson.member_confirm_status === 'DISPUTED' || lesson.member_confirm_status === 'PENDING'));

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
    const {data: records} = useQuery({
        queryKey: ['trainer', 'lesson-records', 'confirmations'],
        queryFn: () => trainerLessonsApi.records({page: 1}).then(response => response.data.data),
    });
    const center = useAuth('trainer').user?.center;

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
        mutationFn: ({target, reason}) => (target.can_request_restore === 1
            ? trainerLessonConfirmationsApi.requestRestore(target.id, {reason})
            : trainerLessonConfirmationsApi.restore(target.id, {reason})
        ).then(response => response.data.data),
        onSuccess: (restoredLesson, {target}) => {
            queryClient.invalidateQueries({queryKey: ['trainer']});
            if (lesson?.id === target.id) setSheet(null);
            if (target.can_request_restore === 1) {
                openDialog({title: '복구를 요청했어요', description: '센터에서 승인하면 1회가 복구돼요.\n마감한 정산 금액은 바뀌지 않아요.', confirmLabel: '확인'});
                return;
            }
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
        if (isMissed(item)) return router.push(`/trainer/lessons/records/write?lesson_ids=${item.id}`);
        if (isUnsent(item)) return router.push(`/trainer/lessons/${item.id}/journal`);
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

    // 달마다 묶어 최근 수업부터 보여 준다
    const items = [...(records ?? []).filter(isMissed), ...(lessons ?? [])]
        .sort((a, b) => new Date(b.scheduled_started_at) - new Date(a.scheduled_started_at));
    // Object.groupBy 는 예전 웹뷰에 없다
    const months = items.reduce((groups, item) => {
        const date = new Date(item.scheduled_started_at);
        const month = `${date.getFullYear()}년 ${date.getMonth() + 1}월`;
        (groups[month] ??= []).push(item);
        return groups;
    }, {});
    const confirmHours = center?.lesson_confirm_hours ?? 24;

    const remaining = lesson?.pt_ticket?.remaining_count;
    const isNoShow = lesson?.is_no_show === 1;
    // 차감 당시 남은 횟수는 서버에 없다 (remaining 은 지금 값)
    const currentCountLabel = `지금 남은 PT ${remaining ?? '-'}회`;
    const restoredCountLabel = `남은 PT ${remaining ?? '-'}회 → ${remaining === undefined ? '-' : remaining + 1}회`;

    return (
        <>
            <div className="mt-[24px] flex flex-col px-[20px] pb-[24px]">
                {lessons !== undefined && records !== undefined && items.length === 0 && <EmptyNotice>확인할 수업이 없어요</EmptyNotice>}
                {Object.entries(months).map(([month, monthItems], index) => (
                    <section key={month} className={index === 0 ? '' : 'mt-[24px]'}>
                        <h2 className={`font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{month}</h2>
                        {index === 0 && <p className={`mt-[8px] ${bodySmallClassName} ${secondaryTextClassName}`}>{`회원이 수강을 확인하거나 일지 전달 후 ${confirmHours}시간이 지나면 수업이 완료되고 1회가 차감돼요.`}</p>}
                        <ul className="mt-[14px] flex flex-col gap-[10px]">
                            {monthItems.map(item => (
                                <li key={item.id} className={recordCardClassName}>
                                    <button type="button" disabled={!isOpenable(item)} onClick={() => openLesson(item)} className="block w-full cursor-pointer text-left disabled:cursor-default">
                                        <span className="flex items-center justify-between gap-[12px]">
                                            <span className={`min-w-0 wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{`${formatMonthDay(item.scheduled_started_at)} · ${item.center_user.name}`}</span>
                                            <span className={`flex-none font-bold ${bodySmallClassName} ${isMissed(item) ? brandTextClassName : primaryTextClassName}`}>{getStatusLabel(item)}</span>
                                        </span>
                                        <span className={`mt-[6px] block wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{getCardDetail(item)}</span>
                                    </button>
                                    {getRestoreRequestNotice(item) && (
                                        <p className={`mt-[8px] wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{getRestoreRequestNotice(item)}</p>
                                    )}
                                    {canRestore(item) && (
                                        <button type="button" onClick={() => openSheet('restore', item)} className={`mt-[10px] !h-[40px] w-full ${recordSecondaryButtonClassName}`}>{item.can_request_restore === 1 ? '회차 복구 요청' : '회차 복구'}</button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
                <button type="button" onClick={() => router.push('/trainer/mypage/settlement')} className={`mt-[10px] w-full !flex-none ${recordPrimaryButtonClassName}`}>정산 내역 보기</button>
            </div>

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
                    <button type="button" disabled={!canRestore(lesson)} onClick={() => setSheet('restore')} className={`${recordPrimaryButtonClassName} disabled:opacity-40`}>{lesson?.can_request_restore === 1 ? '복구 요청' : '1회 복구'}</button>
                </div>
            </TitledBottomSheet>

            <TitledBottomSheet isOpen={sheet === 'restore'} onClose={() => setSheet(null)} title={lesson?.can_request_restore === 1 ? '회차 복구 요청' : '회차 복구'} description={lesson === null ? '' : `${lesson.center_user.name} 회원 · ${restoredCountLabel}`}>
                <div className="flex flex-col gap-[10px] px-[22px] pt-[19px]">
                    <div className={`flex flex-col gap-[8px] ${recordCardClassName}`}>
                        <label htmlFor="restore-reason" className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>복구 사유 (필수)</label>
                        <textarea ref={reasonRef} id="restore-reason" value={reason} maxLength={200} rows={2} placeholder="복구 사유를 입력해 주세요." onChange={event => setReason(event.target.value)} className={`w-full resize-none bg-transparent outline-none select-text ${bodySmallClassName} ${primaryTextClassName} placeholder:text-[color:var(--prot-color-text-secondary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}/>
                    </div>
                    <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{lesson?.can_request_restore === 1
                        ? '정산을 마감한 수업이라 센터에서 승인해야 1회가 복구돼요. 마감한 정산 금액은 바뀌지 않아요.'
                        : `센터에 복구 사유를 기록하고 앱을 쓰는 회원에게는 알려드려요. 마감 전이면 ${isNoShow ? '노쇼 ' : ''}정산 기록도 함께 취소돼요.`}</p>
                </div>
                <div className={sheetButtonRowClassName}>
                    <button type="button" onClick={submitRestore} disabled={restoreMutation.isPending} className={recordPrimaryButtonClassName}>{lesson?.can_request_restore === 1 ? '복구 요청하기' : '1회 복구하기'}</button>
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
