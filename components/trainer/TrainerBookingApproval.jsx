'use client';

import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import {getTrainerBookingStatusLabel} from "@/components/trainer/BookingRequestList";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import {formatApprovalDeadlineNotice, formatMemberSchedule, formatTrainerProduct, formatTrainerTimeRange} from "@/components/trainer/trainerBookingFormat";
import Skeleton from "@/components/app/Skeleton";
import {disabledPrimaryButtonClassName, fixedBottomClassName} from "@/components/app/commonClassNames";
import {purposeChipClassName} from "@/components/trainer/trainerClassNames";
import useTrainerBookingResponse from "@/hooks/useTrainerBookingResponse";
import useTrainerChangeRequestsQuery, {findPendingChangeRequest} from "@/hooks/useTrainerChangeRequestsQuery";
import trainerChangeRequestsApi from "@/lib/api/trainer/trainerChangeRequestsApi";
import trainerPtBookingsApi from "@/lib/api/trainer/trainerPtBookingsApi";
import {PtBookingStatus} from "@/enums/statuses";
import {FormatPtPurpose} from "@/enums/types";
import {DELETED_PT_BOOKING_NOTICE, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {formatMinutesOfDay, formatMonthDay, formatMonthDayTime, formatMonthDayWeekday, formatTime, getMinutesOfDay, isNotFoundError} from "@/lib/util/utils";

/*
 * 트레이너앱 수업 예약 승인. Figma 수업 예약 승인 · 승인 대기(997:19968), 다크(997:20020) 390x844 기준
 * Figma 에 이 화면으로 들어오는 연결이 없어 PT 예약 신청, 변경, 취소 알림(카드와 푸시)이 연다 (알림 url /trainer/schedule/requests/{id}, 퍼블리싱 결정 트레이너앱.md)
 * 신청 한 건은 GET /api/trainer/pt-bookings/{id}. 내 신청이면 다른 센터 신청도 열린다
 *   카드: 상태 칩, 신청한 날(created_at 'M월 D일 신청'), 회원 이름, 수업 날짜와 시간, 상품과 1회 시간, 센터. 회원 요청: 운동 목적(purposes), 요청 사항(description)
 * 아래 [거절], [예약 승인]은 요청 상세 시트와 같은 수락, 반려다 (useTrainerBookingResponse). 응답하면 이 화면을 다시 받아 응답한 상태로 그린다. 버튼 위 문구는 승인 마감(수업 30분 전) 안내다
 *   대기 신청에만 아래 줄을 둔다. 지금 근무 센터의 신청이 아니거나(is_current_center 0) 예약 시각이 지났으면(is_start_passed 1) 서버가 수락을 막아서 버튼을 막고 안내 문구를 바꾼다 (Figma 에 없는 모습, 정해야할것 트레이너-16)
 *   승인, 반려, 취소된 신청과 수업이 취소, 진행, 완료된 승인 신청은 Figma 에 없어 상태 칩 글자만 바꾸고 아래 줄을 그리지 않는다 (정해야할것 트레이너-16)
 * 회원이 그 사이 취소하거나 시간을 바꿀 수 있어 들어올 때마다 다시 받는다
 * 관리자가 지운 신청(404)은 다시시도 화면으로 보내지 않고 헤더 아래에 지운 신청이라고 안내한다. PT 예약 신청, 변경, 취소 알림과 푸시는 신청을 지운 뒤에도 이 화면을 연다
 *   보는 중에 지워진 신청의 [거절], [예약 승인]을 누르면 지운 신청 알림을 띄우고 이 안내로 바뀐다 (useTrainerBookingResponse)
 *   Figma 에 지운 신청 화면이 없어 빈 목록 안내와 같은 안내 한 줄로 그렸다 (퍼블리싱 결정 트레이너앱.md)
 *
 * 이 예약에 기다리는 시간 변경 요청이 있으면 Figma 예약 변경 요청(1837:41568) 모양이다: 제목, 현재 예약 카드, 변경 요청 카드, [변경 거절], [변경 승인]
 *   승인 확인 창은 예약 변경 / 승인 확인(1836:36763). 거절 확인 창은 시안이 없어 예약 거절 확인 모양을 쓴다 (예비 시안)
 *   시안에 없는 승인 기한 줄과 회원 요청 카드는 아래에 남긴다. 요청 API 가 없는 서버(404)에서는 예약 화면 그대로다
 */

// 머리줄 제목. 페이지(app/trainer/schedule/requests/[id])가 그린다
export function TrainerApprovalTitle({bookingId}) {
    const {data} = useTrainerChangeRequestsQuery();

    return findPendingChangeRequest(data, bookingId) ? '예약 변경 요청' : '수업 예약 승인';
}

// '15:00로', '15:30으로'
const withDirectionParticle = (dateTime) => `${formatMonthDayTime(dateTime)}${formatTime(dateTime).endsWith(':00') ? '로' : '으로'}`;

// 대기 신청을 수락, 반려할 수 없을 때 승인 줄 안내 (한 줄에 들어가게 짧게 쓴다)
const getBlockedNotice = (booking) => (booking.is_start_passed === 1 ? '예약 시간이 지나 승인할 수 없어요.' : '지금 근무 센터의 신청만 승인할 수 있어요.');

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const labelClassName = 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const headingClassName = 'text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)]';

// 카드 (예약 세부 정보, 회원 요청). 테두리는 Figma 가 크기에 넣어 테두리 안쪽 20px 여백이다. 다크 시안은 바탕이 background secondary 다
const cardClassName = 'flex flex-col gap-[16px] rounded-[18px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] p-[20px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

// 본문. Figma 스크롤 영역(위 98px)보다 10px 아래에서 시작한다 (머리줄 37px 아래 24px). 아래는 고정 승인 줄(116px)과 스크롤 영역 끝 여백(10px)만큼 비운다
const contentClassName = 'mt-[24px] flex flex-col gap-[14px] px-[20px]';

const actionButtonClassName = `flex h-[52px] items-center justify-center rounded-[115.327px] px-[8px] text-center font-semibold whitespace-nowrap ${labelClassName}`;

// 거절 (PROT / Button, Kind=Secondary, Size=Large 120px)과 예약 승인 (Kind=Primary, Size=Large)
const rejectButtonClassName = `${actionButtonClassName} w-[120px] flex-none cursor-pointer border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName}`;

const acceptButtonClassName = `${actionButtonClassName} min-w-0 flex-1 cursor-pointer bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] disabled:cursor-default dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`;

// 지금 근무 센터의 신청이 아니거나 예약 시각이 지나 누를 수 없는 버튼. Figma 에 비활성 모습이 없어 주 버튼의 비활성(PROT / Button, State=Disabled) 모양을 두 버튼에 쓴다
const disabledButtonClassName = `${disabledPrimaryButtonClassName} h-[52px] ${labelClassName}`;

const responseBarClassName = `${fixedBottomClassName} flex flex-col items-center gap-[10px] border-t border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] px-[20px] pt-[10px] pb-[calc(24px+env(safe-area-inset-bottom))] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]`;

const responseNoticeClassName = `text-center font-medium text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`;

// bookingId: 주소의 신청 id
export default function TrainerBookingApproval({bookingId}) {
    const {data: booking, isLoading, isError, error} = useQuery({
        queryKey: ['trainer', 'pt-bookings', 'detail', Number(bookingId)],
        queryFn: () => trainerPtBookingsApi.show(bookingId, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG).then(response => response.data.data),
        staleTime: 0,
    });
    const response = useTrainerBookingResponse();
    const changes = useTrainerChangeRequestsQuery();
    const changeDialog = useTrainerDialog();
    const queryClient = useQueryClient();
    const changeMutation = useMutation({
        mutationFn: ({id, isApproval}) => trainerChangeRequestsApi[isApproval ? 'approve' : 'reject'](id, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG),
        // 거절 문구(시간이 찼어요 등)는 axiosInstance 가 알린다. 성공, 실패 모두 다시 받는다
        onSettled: () => queryClient.invalidateQueries({queryKey: ['trainer']}),
    });

    // 변경 요청을 받기 전에 예약 모습을 그렸다가 바꾸지 않는다
    if (isLoading || changes.isLoading) return <TrainerBookingApprovalSkeleton/>;

    // 지운 신청은 보는 중에 지워져 다시 받기가 404 여도 받아둔 신청 대신 안내한다
    if (isError && isNotFoundError(error)) {
        return (
            <main className={contentClassName}>
                <EmptyNotice>{DELETED_PT_BOOKING_NOTICE}</EmptyNotice>
            </main>
        );
    }

    // 처음 불러오기가 실패했으면 그릴 것이 없다. 실패 문구(내 예약 신청만 볼 수 있습니다 등)는 axiosInstance 가 알림으로 띄운다. 다시 받기만 실패했으면 받아 둔 신청으로 계속 그린다
    if (isError && booking === undefined) return null;

    const isPending = booking.status === PtBookingStatus.PENDING;
    const canRespond = isPending && booking.is_current_center === 1 && booking.is_start_passed === 0;
    const purposes = booking.purposes ?? [];
    const change = findPendingChangeRequest(changes.data, bookingId);
    const isChangeLoadFailed = changes.data === undefined && changes.isError && ![403, 404].includes(changes.error.response?.status);

    const confirmChange = (isApproval) => changeDialog.openDialog({
        title: isApproval ? '예약 시간을 변경할까요?' : '변경 요청을 거절할까요?',
        description: isApproval
            ? `${booking.center_user.name} 회원 · ${formatMonthDayTime(booking.scheduled_started_at)}에서\n${withDirectionParticle(change.requested_started_at)} 변경해요.`
            : `${formatMemberSchedule(booking)}\n원래 시간에 그대로 수업해요.`,
        confirmLabel: isApproval ? '변경 승인' : '변경 거절',
        cancelLabel: '요청 다시 보기',
        onConfirm: () => changeMutation.mutate({id: change.id, isApproval}),
    });

    return (
        <div className={isPending || change ? 'pb-[126px]' : 'pb-[24px]'}>
            <main className={contentClassName}>
                {isChangeLoadFailed && (
                    <p className={`${bodySmallClassName} ${secondaryTextClassName}`}>시간 변경 요청을 불러오지 못했어요. <button type="button" onClick={() => changes.refetch()} className="cursor-pointer font-semibold underline">다시 시도</button></p>
                )}
                <section className={cardClassName}>
                    <div className="flex items-center justify-between gap-[12px]">
                        <span className="flex-none rounded-[8px] bg-[var(--prot-color-surface-brand-subtle)] px-[9px] py-[4px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]">{change ? '승인 대기' : getTrainerBookingStatusLabel(booking)}</span>
                        <span className={`font-medium whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>{`${formatMonthDay((change ?? booking).created_at)} 신청`}</span>
                    </div>
                    {/* 회원 이름은 API 값이라 길면 줄을 바꾼다 */}
                    <h2 className={`font-bold wrap-anywhere ${headingClassName} ${primaryTextClassName}`}>{`${booking.center_user.name} 회원`}</h2>
                    <hr className="h-px border-0 bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]"/>
                    <div className={`flex flex-col gap-[4px] font-bold ${primaryTextClassName}`}>
                        <p className={labelClassName}>{change ? `현재 예약 · ${formatMonthDayWeekday(booking.scheduled_started_at)}` : formatMonthDay(booking.scheduled_started_at)}</p>
                        <p className={headingClassName}>{formatTrainerTimeRange(booking)}</p>
                    </div>
                    <dl className={`flex flex-col gap-[8px] ${bodySmallClassName}`}>
                        <div className="flex items-start justify-between gap-[12px]">
                            <dt className={`flex-none font-normal ${secondaryTextClassName}`}>상품</dt>
                            <dd className={`min-w-0 text-right font-semibold wrap-anywhere ${primaryTextClassName}`}>{formatTrainerProduct(booking)}</dd>
                        </div>
                        <div className="flex items-start justify-between gap-[12px]">
                            <dt className={`flex-none font-normal ${secondaryTextClassName}`}>센터</dt>
                            <dd className={`min-w-0 text-right font-semibold wrap-anywhere ${primaryTextClassName}`}>{booking.center.name}</dd>
                        </div>
                    </dl>
                </section>

                {change && (
                    <section className={cardClassName}>
                        <h2 className={`font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>변경 요청</h2>
                        <div className={`flex flex-col gap-[4px] font-bold ${primaryTextClassName}`}>
                            <p className={labelClassName}>{`변경 후 · ${formatMonthDayWeekday(change.requested_started_at)}`}</p>
                            <p className={headingClassName}>{`${formatTime(change.requested_started_at)}–${formatMinutesOfDay(getMinutesOfDay(formatTime(change.requested_started_at)) + change.lesson_minutes)}`}</p>
                        </div>
                        <div className="flex flex-col gap-[7px]">
                            <h3 className={`font-bold ${labelClassName} ${primaryTextClassName}`}>변경 사유</h3>
                            {change.reason ? (
                                <p className={`select-text font-normal whitespace-pre-line wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{change.reason}</p>
                            ) : (
                                <EmptyNotice>없음</EmptyNotice>
                            )}
                        </div>
                        <dl className={bodySmallClassName}>
                            <div className="flex items-start justify-between gap-[12px]">
                                <dt className={`flex-none font-normal ${secondaryTextClassName}`}>승인 기한</dt>
                                <dd className={`min-w-0 text-right font-semibold ${primaryTextClassName}`}>{formatMonthDayTime(change.approval_deadline_at)}</dd>
                            </div>
                        </dl>
                    </section>
                )}

                <section className={cardClassName}>
                    <h2 className={`font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>회원 요청</h2>
                    <div className="flex flex-col gap-[7px]">
                        <h3 className={`font-bold ${labelClassName} ${primaryTextClassName}`}>운동 목적</h3>
                        {/* 운동 목적, 요청 사항이 없는 신청은 Figma 에 없어 요청 상세 시트처럼 '없음' 한 줄을 둔다 (사용자 지시 12-01) */}
                        {/* PROT / Controls (Kind=Secondary, Size=Small). Figma 는 두 칩의 테두리 색과 그림자가 달라 첫 칩 모양(#efefef 테두리, 그림자 없음)으로 통일한다 */}
                        {/* 개수가 API 값이라 넘치면 다음 줄로 보낸다. 칩 모양은 요청 상세 시트와 같은 purposeChipClassName 이다 */}
                        {purposes.length === 0 ? (
                            <EmptyNotice>없음</EmptyNotice>
                        ) : (
                            <ul className="flex flex-wrap gap-[6px]">
                                {purposes.map(purpose => (
                                    <li key={purpose} className={purposeChipClassName}>
                                        <span className="min-w-0 truncate">{FormatPtPurpose[purpose]}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <div className="flex flex-col gap-[7px]">
                        <h3 className={`font-bold ${labelClassName} ${primaryTextClassName}`}>요청 사항</h3>
                        {/* 회원이 쓴 글이라 넣은 줄바꿈을 그대로 두고 길면 줄을 바꾼다. 길게 눌러 선택할 수 있다 (AppFrame 은 글자 선택을 막는다) */}
                        {booking.description ? (
                            <p className={`select-text font-normal whitespace-pre-line wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{booking.description}</p>
                        ) : (
                            <EmptyNotice>없음</EmptyNotice>
                        )}
                    </div>
                </section>
            </main>

            {change && (
                <div className={responseBarClassName}>
                    <p className={responseNoticeClassName}>승인하면 수업 시간이 변경돼요.</p>
                    <div className="flex w-full gap-[8px]">
                        <button type="button" onClick={() => confirmChange(false)} disabled={changeMutation.isPending} className={rejectButtonClassName}>변경 거절</button>
                        <button type="button" onClick={() => confirmChange(true)} disabled={changeMutation.isPending} className={acceptButtonClassName}>변경 승인</button>
                    </div>
                </div>
            )}

            {isPending && (
                // 승인 처리 줄. Figma 는 화면 아래 116px 높이(위 11px, 아래 24px)에 위쪽 1px 선을 두었다. 아래 안전 영역만큼 더 올린다
                <div className={responseBarClassName}>
                    <p className={responseNoticeClassName}>
                        {canRespond ? formatApprovalDeadlineNotice(booking) : getBlockedNotice(booking)}
                    </p>
                    {canRespond ? (
                        // 응답을 보내는 동안 다시 누르지 않게 막는다. 응답하면 이 화면을 다시 받아 아래 줄이 없어진다 (useTrainerBookingResponse 가 ['trainer', 'pt-bookings'] 를 무효화)
                        <div className="flex w-full gap-[8px]">
                            <button type="button" onClick={() => response.confirmReject(booking)} disabled={response.isPending} className={rejectButtonClassName}>거절</button>
                            <button type="button" onClick={() => response.accept(booking)} disabled={response.isPending} className={acceptButtonClassName}>예약 승인</button>
                        </div>
                    ) : (
                        <div className="flex w-full gap-[8px]">
                            <button type="button" disabled className={`${disabledButtonClassName} w-[120px] flex-none`}>거절</button>
                            <button type="button" disabled className={`${disabledButtonClassName} min-w-0 flex-1`}>예약 승인</button>
                        </div>
                    )}
                </div>
            )}
            <TrainerDialog {...response.dialogProps}/>
            <TrainerDialog {...changeDialog.dialogProps}/>
        </div>
    );
}

// 받기 전 자리. 두 카드 틀은 그대로 두고 칩, 이름, 일시, 상품과 센터 줄, 운동 목적 칩, 요청 사항 줄을 같은 크기의 상자로 그린다 (아래 승인 줄은 상태를 알고 나서 그린다)
function TrainerBookingApprovalSkeleton() {
    return (
        <div aria-busy="true" className="pb-[126px]">
            <div className={contentClassName}>
                <div className={cardClassName}>
                    <div className="flex items-center justify-between">
                        <Skeleton className="h-[26px] w-[60px] rounded-[8px]"/>
                        <Skeleton className="my-[3px] h-[12px] w-[64px] rounded-[4px]"/>
                    </div>
                    <Skeleton className="my-[4px] h-[24px] w-[120px] rounded-[6px]"/>
                    <hr className="h-px border-0 bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]"/>
                    <div className="flex flex-col gap-[4px]">
                        <Skeleton className="my-[3px] h-[14px] w-[56px] rounded-[4px]"/>
                        <Skeleton className="my-[4px] h-[24px] w-[160px] rounded-[6px]"/>
                    </div>
                    <div className="flex flex-col gap-[8px]">
                        <Skeleton className="my-[3px] h-[14px] w-full rounded-[4px]"/>
                        <Skeleton className="my-[3px] h-[14px] w-full rounded-[4px]"/>
                    </div>
                </div>
                <div className={cardClassName}>
                    <Skeleton className="my-[4px] h-[18px] w-[72px] rounded-[4px]"/>
                    <div className="flex flex-col gap-[7px]">
                        <Skeleton className="my-[3px] h-[14px] w-[56px] rounded-[4px]"/>
                        <Skeleton className="h-[40.31px] w-[88px] rounded-[115.327px]"/>
                    </div>
                    <div className="flex flex-col gap-[7px]">
                        <Skeleton className="my-[3px] h-[14px] w-[56px] rounded-[4px]"/>
                        <Skeleton className="my-[3px] h-[14px] w-[220px] max-w-full rounded-[4px]"/>
                    </div>
                </div>
            </div>
        </div>
    );
}
