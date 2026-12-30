import {formatDate, formatMonthDay, formatMonthDayTime, formatSameDayEndTime, formatTime} from "@/lib/util/utils";

// 승인 마감은 수업 시작 30분 전이다 (백엔드 PtBooking::APPROVAL_DEADLINE_MINUTES). 트레이너 신청 응답에는 마감 시각이 없어 여기서 뺀다
const APPROVAL_DEADLINE_MILLISECONDS = 30 * 60 * 1000;

// 시안은 시간 범위를 '–', 값 사이를 '·' 로 쓴다. 공용 formatBookingTimeRange, formatBookingProduct 는 회원앱과 같이 써서 따로 둔다
export const formatTrainerTimeRange = (booking, separator = '–') => `${formatTime(booking.scheduled_started_at)}${separator}${formatSameDayEndTime(booking.scheduled_started_at, booking.scheduled_ended_at)}`;

// '10시', '10시 30분' (HH:MM)
export const formatTrainerHour = (time) => {
    const [hour, minute] = time.split(':').map(Number);

    return minute === 0 ? `${hour}시` : `${hour}시 ${minute}분`;
};

export const formatTrainerProduct = (booking) => `${booking.product_name} · ${booking.lesson_minutes}분`;

export const formatMemberSchedule = (booking) => `${booking.center_user.name} 회원 · ${formatMonthDay(booking.scheduled_started_at)} ${formatTrainerTimeRange(booking)}`;

export const formatApprovalDeadlineNotice = (booking) => {
    const startedAt = Date.parse(`${formatDate(booking.scheduled_started_at)}T${formatTime(booking.scheduled_started_at)}:00+09:00`);

    return `${formatMonthDayTime(startedAt - APPROVAL_DEADLINE_MILLISECONDS)}까지 승인하지 않으면 자동 종료돼요.`;
};
