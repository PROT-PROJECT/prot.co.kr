'use client';

import {useId} from "react";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import EmptyNotice from "@/components/app/EmptyNotice";
import useOpenTrainerConversation from "@/hooks/useOpenTrainerConversation";
import useTrainerBookingResponse from "@/hooks/useTrainerBookingResponse";
import {FormatPtPurpose} from "@/enums/types";
import {formatBookingProduct, formatBookingTimeRange, formatElapsedDays, formatMonthDayWeekday} from "@/lib/util/utils";
import MessageIconButton from "@/components/trainer/MessageIconButton";
import UserStatusBadge from "@/components/trainer/UserStatusBadge";
import {purposeChipClassName} from "@/components/trainer/trainerClassNames";

// 트레이너 PT 예약 요청 상세 바텀시트. Figma 수정본 수업 예약 승인 · 요청 상세 시트 원형(1:9874, 예전 요청사항), 다크(31:29908) 390x693 기준
// 수정본은 제목이 '예약 요청 상세', 버튼이 [거절](110px), [예약 승인]이고 버튼 줄 양옆이 20px 다
// 목록 위에 시트가 뜬 모습(1:10574, 다크 31:30642)은 이 시트를 참고용으로 겹쳐 놓은 프레임이라 만들지 않는다
// Figma 프로토타입: 거절, 예약 승인 → 닫기(CLOSE). 시트를 띄우는 연결은 없어 전환은 다른 바텀시트와 같은 BottomSheet 기본값(아래에서 위로 0.3초 EASE_OUT)이다
// 딤은 시트 프레임(1:9874)의 Figma overlayBackground(검정 45%)다 (시트가 뜬 모습 프레임 1:10574 에 그려진 딤 색이 아니라 다른 시트와 같은 기준)
// Figma 는 거절, 예약 승인에만 닫기를 걸었지만, 딤을 누르거나 아래로 끌어내려 내용만 보고 닫을 수 있다 (BottomSheet, 정해야할것 트레이너-3)
// 위쪽 손잡이는 Figma 에 닫기 연결이 없는 그림이라 누를 수 없다
// Figma 는 높이 693px 시트의 머리 줄과 아래 버튼 줄 사이를 안쪽 스크롤로 그렸다. 같은 높이로 두고 화면이 낮으면 가운데만 스크롤한다
// 값은 목록에서 고른 신청 그대로다 (설계 07 화면별 API 73, 열 때 API 없음)
//   받은 때 '방금 전' 은 신청 시각(created_at, 하루가 넘으면 'N일 전'), 회원 '11번째, 이용중' 은 이 신청이 수업이 되면 붙을 회차(round)와 회원 상태(center_user.status). 상태는 Figma 글자 대신 회원 목록과 같은 상태 뱃지로 그린다 (사용자 지시 11-25, 12-01, 확정된 것 트레이너-14)
//   날짜, 시간 '19:00 - 20:00' 은 신청한 수업 시각, 상품 'PT 1회권, 60분' 은 신청 때 상품명과 1회 시간, 장소는 센터, 운동목적은 purposes, 요청 사항은 description
//   Figma 의 가운뎃점과 긴 줄표는 쉼표와 - 로 쓴다 (정해야할것 연동-6)
// 예약 승인, 거절: 수업 예약 승인 화면과 같은 처리다 (useTrainerBookingResponse). 응답을 받으면 성공, 실패 모두 시트를 닫는다
//   거절되면 다시 눌러도 같은 이유로 거절되는 신청이라 시트에 두지 않고 다시 받은 목록을 보여준다
// 메시지 버튼은 Figma 연결이 없지만 회원정보 화면의 메시지처럼 그 회원과의 대화를 열고 대화 상세(/trainer/messages/{id})로 간다 (12 POST /api/trainer/conversations)

const panelClassName = 'flex h-[calc(693px+env(safe-area-inset-bottom))] flex-col rounded-tl-[27.678px] rounded-tr-[27.678px] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_13.839px_23.065px_rgba(23,23,23,0.16)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const sectionTitleClassName = `font-extrabold ${bodySmallClassName} ${primaryTextClassName}`;

// 아래 버튼 줄 버튼. Figma 수정본은 [거절]이 110px, [예약 승인]이 남은 폭이다. 폭은 쓰는 쪽이 정한다
const actionButtonClassName = 'flex h-[52px] cursor-pointer items-center justify-center rounded-[115.327px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

// isOpen: 열림 여부, onClose: 닫기 (거절, 예약 승인의 응답을 받으면 부르고, 응답을 기다리는 중이 아니면 딤과 끌어내리기도 부른다), booking: 고른 신청 (트레이너 신청 목록 응답 한 건, 열기 전에는 null)
export default function BookingRequestSheet({isOpen, onClose, booking}) {
    const titleId = useId();
    const openConversation = useOpenTrainerConversation();
    const respondMutation = useTrainerBookingResponse(booking === null ? null : booking.id, onClose);
    // 응답을 보내는 동안과 대화로 넘어가는 동안 버튼을 막는다
    const isActionDisabled = respondMutation.isPending || openConversation.isPending || openConversation.isSuccess;

    // 응답을 보내는 동안은 딤과 끌어내리기로 닫지 않는다. 응답이 오면 onSuccess, onError 가 닫는다
    // 시트는 하나를 모든 신청이 같이 써서, 닫고 다른 신청을 열면 앞 신청의 응답이 그 시트를 닫거나 그 위에 알림을 띄운다
    const closeUnlessResponding = () => {
        if (!respondMutation.isPending) onClose();
    };

    // 시트를 처음 열기 전에는 그릴 신청이 없어 시트 틀만 그려 둔다 (BottomSheet 는 닫혀 있어도 그려 두고 열림 상태로 전환한다)
    if (booking === null) {
        return <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={panelClassName}/>;
    }

    const details = [
        {key: 'date', label: '날짜', value: formatMonthDayWeekday(booking.scheduled_started_at)},
        {key: 'time', label: '시간', value: formatBookingTimeRange(booking)},
        {key: 'product', label: '상품', value: formatBookingProduct(booking)},
        {key: 'place', label: '장소', value: booking.center.name},
    ];
    const purposes = booking.purposes ?? [];

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={closeUnlessResponding}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={panelClassName}
        >
            <span className="absolute top-[10px] left-1/2 h-[4.002px] w-[36.005px] -translate-x-1/2 rounded-[var(--prot-shared-cornerradius-4-613064289093018,4.613px)] bg-[var(--prot-color-supporting-edede9)] dark:bg-[var(--prot-dark-text-secondary)]"/>

            {/* 제목 옆 시계와 받은 때. Figma 는 제목 오른쪽 3px 에 시계를, 시계 오른쪽 4.54px 에 글자를 두었다 */}
            <div className="flex h-[61.15px] flex-none items-start pt-[35px] pl-[20px]">
                <h2 id={titleId} className={`font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>예약 요청 상세</h2>
                <ThemeImg className="mt-[9.43px] ml-[3px] flex-none" src="/images/trainer-schedule/icon_clock.svg" darkSrc="/images/trainer-schedule/icon_clock_dark.svg" width={14} height={14} alt=""/>
                <span className="mt-[6.86px] ml-[4.54px] font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{formatElapsedDays(booking.created_at)}</span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-[22px] pt-[17.99px]">
                {/* PROT / Card (Kind=Content 8). 회원 정보는 Figma 에서 카드 오른쪽 밖(x 271)까지 나와 있어, 다크 시안처럼 카드 오른쪽 10px 안에 맞춘다 */}
                {/* Figma 는 높이 77.995px 카드에 위 여백 24px 로 그려서 '11번째' 줄이 카드 아래 끝에 붙어보였다. 높이를 고정하지 않고 위아래 여백을 16px 로 같게 둔다 (사용자 지시 12-01) */}
                <div className="rounded-[18.452px] bg-[var(--prot-color-surface-canvas)] px-[16px] py-[16px] dark:bg-[var(--prot-dark-background-secondary)]">
                    <p className={`truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{booking.center_user.name}</p>
                    {/* 뱃지(24px)가 글자 줄(20px)보다 2px 씩 높아서 위 여백을 2px 줄여 글자 자리를 Figma 그대로 둔다 */}
                    <div className="-mr-[6px] mt-[5px] flex items-center justify-end gap-[6px] dark:mt-[3.78px]">
                        <span className={`font-normal whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{`${booking.round}번째`}</span>
                        <UserStatusBadge status={booking.center_user.status}/>
                    </div>
                </div>

                {/* 두 번째 열은 Figma 자리(x 201)대로 첫 열 176.99px, 둘째 열 167px 비율로 나눈다 */}
                <dl className="mt-[19.015px] grid grid-cols-[176.99fr_167fr] gap-y-[12.71px] pl-[2.01px]">
                    {details.map(detail => (
                        <div key={detail.key} className="min-w-0">
                            <dt className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{detail.label}</dt>
                            <dd className={`mt-[0.28px] font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>{detail.value}</dd>
                        </div>
                    ))}
                </dl>

                {/* 운동 목적, 요청 사항이 없는 신청은 Figma 에 없어(요청사항 1:9874) 칩 줄과 카드 자리에 '없음' 한 줄을 둔다 (사용자 지시 12-01) */}
                {/* 제목은 Figma 수정본 '운동 목적' 이다. 신청 목록 위 시트(1:10574)의 옆 글자 '(중복 선택)' 은 원형(1:9874)에 없어 넣지 않는다 (퍼블리싱 결정 트레이너앱) */}
                <h3 className={`mt-[28.43px] ${sectionTitleClassName}`}>운동 목적</h3>
                {/* PROT / Controls (Kind=Secondary, Size=Small). Figma 는 두 칩의 테두리 색과 그림자가 달라 첫 칩 모양(#efefef 테두리, 그림자 없음)으로 통일한다 */}
                {/* 칩 모양은 수업 예약 승인 화면(TrainerBookingApproval)과 같은 purposeChipClassName 이다 */}
                {purposes.length === 0 ? (
                    <EmptyNotice className="mt-[var(--prot-shared-itemspacing-11,11px)]">없음</EmptyNotice>
                ) : (
                    <ul className="mt-[var(--prot-shared-itemspacing-11,11px)] flex flex-wrap gap-[var(--prot-shared-itemspacing-6,6px)]">
                        {purposes.map(purpose => (
                            <li key={purpose} className={purposeChipClassName}>
                                <span className="min-w-0 truncate">{FormatPtPurpose[purpose]}</span>
                            </li>
                        ))}
                    </ul>
                )}

                <h3 className={`mt-[21.43px] ${sectionTitleClassName}`}>요청 사항</h3>
                {booking.description ? (
                    <>
                        {/* PROT / Card (Kind=Secondary, State=Selected). 회원이 쓴 글이라 길면 줄을 바꾸고 카드가 늘어난다. 오른쪽 여백은 왼쪽과 같게 둔다 (회원이 넣은 줄바꿈은 그대로 둔다). 길게 눌러 선택할 수 있다 (AppFrame 은 글자 선택을 막는다) */}
                        <p className={`mt-[var(--prot-shared-itemspacing-10,10px)] min-h-[82.977px] select-text rounded-[var(--prot-shared-cornerradius-16-14572525024414,16.146px)] border-[1.153px] border-[var(--prot-color-brand-primary-alpha-13)] bg-[var(--prot-color-surface-default-alpha-53)] px-[14.847px] pt-[16.977px] pb-[43.694px] font-normal ${bodySmallClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:px-[16px] dark:pt-[16px] dark:pb-[44.671px] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)] whitespace-pre-line wrap-anywhere`}>{booking.description}</p>
                    </>
                ) : (
                    <EmptyNotice className="mt-[var(--prot-shared-itemspacing-10,10px)]">없음</EmptyNotice>
                )}
            </div>

            {/* Figma 수정본 버튼 줄은 양옆 20px 이다 */}
            <div className="flex h-[calc(86.576px+env(safe-area-inset-bottom))] flex-none items-center gap-[8px] border-t-[0.659px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[20px] pb-[env(safe-area-inset-bottom)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <MessageIconButton onClick={() => openConversation.mutate(booking.center_user_id)} disabled={isActionDisabled}/>
                <button type="button" onClick={() => respondMutation.mutate({isAccepted: false})} disabled={isActionDisabled} className={`${actionButtonClassName} w-[110px] flex-none disabled:cursor-default border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[8px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName}`}>거절</button>
                <button type="button" onClick={() => respondMutation.mutate({isAccepted: true})} disabled={isActionDisabled} className={`${actionButtonClassName} min-w-0 flex-1 disabled:cursor-default bg-[var(--prot-color-brand-primary)] px-[8px] text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`}>예약 승인</button>
            </div>
        </BottomSheet>
    );
}
