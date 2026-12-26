import Skeleton from "@/components/app/Skeleton";
import {formatBookingProduct, formatBookingTimeRange, formatMonthDayWeekday, getGivenNameInitial} from "@/lib/util/utils";

// 예약한 수업 카드 (PROT / Card / Patterns, Kind=Schedule 63). 트레이너 원, 트레이너와 센터, 날짜, 시간, 장소, 구분 칸
// 예약확정 시트(1:8029)와 PT 예약 승인 대기(997:20072), 확정 및 관리(997:20176), 취소 확인(997:20442) 화면이 같이 쓴다
// 다크 시안은 카드 위쪽 안에 흰 5% 1px 선(inset 그림자)과 그림자가 있다
// 트레이너, 센터, 장소, 구분은 API 값이라 길면 줄바꿈되고 카드가 아래로 늘어난다

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const detailLabelClassName = `font-semibold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`;

// Figma 값 글자는 이름 글자와 1.66px 겹쳐 있다
const detailValueClassName = `-mt-[1.66px] font-bold ${bodySmallClassName} ${primaryTextClassName}`;

// initial: 원 안 글자 (트레이너 이름의 성을 뺀 첫 글자), trainerName: 트레이너 (김민수 트레이너), centerName: 센터와 장소 (스트롱핏 강남점)
// dateLabel: 날짜 (5월 14일 (수)), timeLabel: 시간 (19:00 - 20:00), productName: 구분 (PT 1회권, 60분)
// className: 위 간격. 트레이너 원은 Figma 수정본(12-04)에서 예약 신청 시트와 PT 예약 화면 모두 brand primary 다
export default function BookingLessonCard({initial, trainerName, centerName, subtitle = centerName, dateLabel, timeLabel, productName, productLabel = '구분', className = ''}) {
    return (
        <div className={`rounded-[var(--prot-shared-cornerradius-16,16px)] border border-[var(--prot-color-brand-primary-alpha-13)] bg-[var(--prot-color-surface-default)] px-[15.67px] pt-[15.66px] pb-[13.67px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)] ${className}`}>
            <div className="flex items-start gap-[12px]">
                <span className="flex size-[44px] flex-none items-center justify-center rounded-[22px] bg-[var(--prot-color-brand-primary)] p-[8px] dark:bg-[var(--prot-dark-brand-primary)]">
                    <span className="text-center font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-surface-default)] dark:text-[color:var(--prot-dark-background-main)]">{initial}</span>
                </span>
                <span className={`mt-[3.67px] flex min-w-0 flex-1 flex-col gap-[3px] ${bodySmallClassName}`}>
                    <span className={`font-extrabold wrap-anywhere ${primaryTextClassName}`}>{trainerName}</span>
                    <span className={`font-normal wrap-anywhere ${secondaryTextClassName}`}>{subtitle}</span>
                </span>
            </div>
            {/* 위 간격은 센터명 아래 끝(카드 안쪽 62.33px) 기준이다. 두 번째 칸은 Figma 에서 카드 안쪽 179px 에서 시작한다. 좌우 여백이 같을 때 칸 사이 10px 이면 같은 자리다 */}
            <dl className="mt-[8.33px] grid grid-cols-2 gap-x-[10px] gap-y-[5px]">
                <div className="flex min-w-0 flex-col">
                    <dt className={detailLabelClassName}>날짜</dt>
                    <dd className={detailValueClassName}>{dateLabel}</dd>
                </div>
                <div className="flex min-w-0 flex-col">
                    <dt className={detailLabelClassName}>시간</dt>
                    <dd className={detailValueClassName}>{timeLabel}</dd>
                </div>
                <div className="flex min-w-0 flex-col">
                    <dt className={detailLabelClassName}>장소</dt>
                    <dd className={`${detailValueClassName} wrap-anywhere`}>{centerName}</dd>
                </div>
                <div className="flex min-w-0 flex-col">
                    <dt className={detailLabelClassName}>{productLabel}</dt>
                    <dd className={`${detailValueClassName} wrap-anywhere`}>{productName}</dd>
                </div>
            </dl>
        </div>
    );
}

// PT 예약 신청 한 건(GET /api/pt-bookings/{id} 응답)으로 그리는 카드 (예약 상세, 예약 관리, 예약 취소). 구분은 상품과 1회 시간이다 (PT 1회권, 60분)
export function PtBookingLessonCard({ptBooking, className = ''}) {
    return (
        <BookingLessonCard
            initial={getGivenNameInitial(ptBooking.trainer.name)}
            trainerName={`${ptBooking.trainer.name} 트레이너`}
            centerName={ptBooking.center.name}
            dateLabel={formatMonthDayWeekday(ptBooking.scheduled_started_at)}
            timeLabel={formatBookingTimeRange(ptBooking)}
            productName={formatBookingProduct(ptBooking)}
            className={className}
        />
    );
}

// 받기 전 자리. 카드 틀은 그대로 두고 원과 이름, 센터, 날짜, 시간, 장소, 구분 글자를 같은 크기의 상자로 그린다 (Figma 카드 높이 164px)
export function BookingLessonCardSkeleton({className = ''}) {
    const detailSkeleton = (
        <div className="flex flex-col">
            <Skeleton className="my-[3px] h-[12px] w-[24px] rounded-[4px]"/>
            <Skeleton className="mt-[1.34px] mb-[3px] h-[14px] w-[88px] max-w-full rounded-[4px]"/>
        </div>
    );

    return (
        <div aria-busy="true" className={`rounded-[var(--prot-shared-cornerradius-16,16px)] border border-[var(--prot-color-brand-primary-alpha-13)] bg-[var(--prot-color-surface-default)] px-[15.67px] pt-[15.66px] pb-[13.67px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}>
            <div className="flex items-start gap-[12px]">
                <Skeleton className="size-[44px] flex-none rounded-[22px]"/>
                <div className="mt-[3.67px] flex flex-1 flex-col gap-[3px]">
                    <Skeleton className="my-[3px] h-[14px] w-[96px] rounded-[4px]"/>
                    <Skeleton className="my-[3px] h-[14px] w-[80px] rounded-[4px]"/>
                </div>
            </div>
            <div className="mt-[8.33px] grid grid-cols-2 gap-x-[10px] gap-y-[5px]">
                {detailSkeleton}
                {detailSkeleton}
                {detailSkeleton}
                {detailSkeleton}
            </div>
        </div>
    );
}
