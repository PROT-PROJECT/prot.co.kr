import Skeleton from "@/components/app/Skeleton";
import {borderColorClassName} from "@/components/owner/ownerClassNames";
import {ConsultationStatus} from "@/enums/statuses";
import {FormatConsultationPurpose} from "@/enums/types";
import {addDays, formatDate, formatMonthDay, getWeekStartDate, isDateText} from "@/lib/util/utils";

// 회원 상담 신청 내역 캘린더 보기의 주간 시간표. Figma 회원 상담 신청 내역02_캘린더(1:1022), 다크(31:33287)
// 상담 칸을 누르면 상담 신청 확인 패널(1:1443)을 띄운다. Figma 에 여는 연결은 없고 그 프레임 이름(해당 상담 신청 클릭시)을 따랐다
// 상담 칸의 가로 자리와 폭은 그 칸이 놓인 요일 열을 따르고(화면 폭이 바뀌어도 열을 따라간다), 세로 자리와 높이는 Figma 값이다
// 고른 주의 월 ~ 일을 그린다 (GET /api/owner/consultations/calendar 의 started_at, ended_at. 05 화면별 API 102). 주소에 주가 없거나 날짜가 아니면 오늘이 든 주다
//   ‹ › 는 앞뒤 주로 옮긴다. 오늘 열은 바탕과 머리 글자를 칠한다 (Figma 는 월요일 열을 칠해 두었다)
//   상담 칸은 방문 일시의 요일 열, 시간 줄에 '{회원 이름} / {방문 목적}' 으로 그린다. 시간 줄은 7시부터 24시까지이고, 그보다 이른 상담이 있으면 그 시부터 그린다
//   같은 시간 줄에 상담이 여럿이면(관리자가 시간을 옮긴 경우 등) 그 칸을 나눠 나란히 그린다
//   칸 색은 Figma 가 무엇을 뜻하는지 적지 않아 미응답은 브랜드 색, 수락한 상담은 회색으로 둔다 (이대로 정했다, 사용자 지시 12-01, 확정된 것 대표연동-8 일부). 반려한 상담은 서버가 내려주지 않는다
//   받기 전에는 요일 머리 아래 시간표 자리에 스켈레톤을 두고, 받지 못하면 그 자리를 비운다

const weekdayLabels = ['월', '화', '수', '목', '금', '토', '일'];

// 주소의 주(그 주 월요일 'YYYY-MM-DD'. 비었거나 날짜가 아니면 오늘이 든 주)를 월 ~ 일 날짜로 푼다. startedAt, endedAt 은 캘린더 조회 기간이다
export const getWeekRange = (week) => {
    const startedAt = getWeekStartDate(isDateText(week) ? week : formatDate(new Date()));
    const dates = weekdayLabels.map((label, index) => ({label, date: addDays(startedAt, index)}));

    return {startedAt, endedAt: dates[6].date, dates};
};

// 처음 시간 줄과 끝 시간 줄 (Figma 7시 ~ 24시)
const firstHour = 7;
const lastHour = 24;

// 방문 일시 'YYYY-MM-DD HH:MM:SS' (한국 시간)의 날짜와 시
const getVisitDate = (consultation) => consultation.visited_at.slice(0, 10);
const getVisitHour = (consultation) => Number(consultation.visited_at.slice(11, 13));

// 상담 칸 색. 미응답은 브랜드 색, 수락한 상담은 회색이다
const brandEventClassName = 'bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';
const grayEventClassName = 'bg-[var(--prot-color-text-muted-contrast)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 시간 열(30px) 과 요일 열 7개
const gridClassName = 'grid grid-cols-[30px_repeat(7,minmax(0,1fr))]';

// 주 넘기기 ‹ ›. Figma 는 Display Bold 글자로 그렸고 오른쪽은 좌우를 뒤집었다
// 시간표 상자 기준으로 Figma 자리대로 요일 머리 위에서 1px 아래에 둔다 (요일, 날짜 글자와의 자리는 머리 높이를 늘리기 전과 같다)
// 시간표 상자 기준이라 상담 신청 툴바가 좁은 화면에서 두 줄이 되어도 요일 머리를 따라간다
const weekMoveClassName = 'absolute top-[1px] flex w-[12px] cursor-pointer justify-center text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)] font-bold whitespace-nowrap text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// weekRange: getWeekRange 값, consultations: 그 주의 상담 신청 (받기 전이나 받지 못했으면 null), isLoading: 받는 중인지
// onChangeWeek(week): 앞뒤 주로 옮길 때 (그 주 월요일), onSelect(consultation): 상담 칸을 누를 때 (상담 신청 확인 패널을 띄운다)
export default function ConsultationCalendar({weekRange, consultations, isLoading, onChangeWeek, onSelect}) {
    const today = formatDate(new Date());
    const earliestHour = consultations === null || consultations.length === 0 ? firstHour : Math.min(firstHour, ...consultations.map(getVisitHour));
    const hours = Array.from({length: lastHour - earliestHour + 1}, (_, index) => index + earliestHour);

    return (
        <>
            {/* 시간표 상자. Figma 는 마지막 시간 줄 아래를 2px 비워 둔다. 다크 시안은 그림자가 없다 */}
            <div className={`relative mt-[20.92px] mr-[20px] mb-[19px] ml-[19px] overflow-clip pb-[2px] rounded-[var(--prot-shared-cornerradius-18,18px)] border bg-[var(--prot-color-surface-default)] shadow-[0px_1px_2px_0px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none ${borderColorClassName}`}>
                {/* 요일 머리. 오늘 칸은 바탕을 칠하고 밝은 시안에서 글자를 브랜드 색으로 칠한다 (다크 시안은 흰 글자) */}
                {/* Figma 는 칸 높이(45.43px)보다 날짜 글자가 아래로 넘쳐 머리 아랫선에 걸쳐서 날짜가 선에 닿아보였다. 칸 높이를 위 여백과 요일, 날짜 글자를 더한 높이(52px)로 늘린다 (사용자 지시 12-01) */}
                <div className={`${gridClassName} h-[52.571px] grid-rows-[52px] border-b-[0.571px] ${borderColorClassName}`}>
                    <span/>
                    {weekRange.dates.map(weekDay => (
                        <div
                            key={weekDay.date}
                            className={`flex flex-col items-center gap-[var(--prot-shared-itemspacing-2,2px)] pt-[var(--prot-shared-paddingtop-4,4px)] whitespace-nowrap ${weekDay.date === today ? 'bg-[var(--prot-color-surface-canvas)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]' : 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]'}`}
                        >
                            <span className="text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] font-bold">{weekDay.label}</span>
                            <span className="text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-medium">{formatMonthDay(weekDay.date)}</span>
                        </div>
                    ))}
                </div>

                {/* 주 넘기기. Figma 는 카드 왼쪽에서 35px, 오른쪽에서 36.14px 를 가운데로 두고 요일 머리 위에 겹쳐 그렸다 (시간표 상자 안쪽 기준 왼쪽 9px, 오른쪽 9.13px) */}
                <button type="button" aria-label="이전 주" onClick={() => onChangeWeek(addDays(weekRange.startedAt, -7))} className={`${weekMoveClassName} left-[9px]`}>‹</button>
                <button type="button" aria-label="다음 주" onClick={() => onChangeWeek(addDays(weekRange.startedAt, 7))} className={`${weekMoveClassName} right-[9.13px]`}>
                    <span className="block -scale-x-100">‹</span>
                </button>

                {isLoading && (
                    // 받기 전 시간표 자리 (시간 줄 18개 높이)
                    <div aria-busy="true" className="p-[12px]">
                        <Skeleton className="h-[574px] rounded-[12px]"/>
                    </div>
                )}
                {!isLoading && consultations !== null && hours.map(hour => (
                    // 시간 줄. Figma 는 21시 아래, 22시와 23시 위아래 선을 다르게 그렸는데 다른 줄과 같게 줄마다 아래 선 하나로 맞추고 마지막 줄은 선을 두지 않는다
                    <div key={hour} className={`${gridClassName} h-[33px] border-b-[0.571px] last:border-b-0 ${borderColorClassName}`}>
                        <span className="pr-[var(--prot-shared-paddingright-4,4px)] text-right text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{hour}</span>
                        {weekRange.dates.map(weekDay => {
                            const slotConsultations = consultations.filter(item => getVisitDate(item) === weekDay.date && getVisitHour(item) === hour);
                            return (
                                // 오늘 열은 밝은 시안에서만 옅은 브랜드 색을 깐다 (다크 시안은 상자와 같은 색)
                                <div key={weekDay.date} className={`relative border-l-[0.571px] ${borderColorClassName} ${weekDay.date === today ? 'bg-[var(--prot-color-brand-primary-alpha-2)] dark:bg-transparent' : ''}`}>
                                    {slotConsultations.length > 0 && (
                                        <div className="absolute inset-x-0 top-[6px] flex h-[22px] gap-[2px]">
                                            {slotConsultations.map(consultation => (
                                                // 칸 색은 Figma 에 뜻이 없어 미응답은 브랜드 색, 수락은 회색으로 둔다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 대표연동-8 일부)
                                                <button
                                                    key={consultation.id}
                                                    type="button"
                                                    onClick={() => onSelect(consultation)}
                                                    className={`flex h-full min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-5,5px)] px-[4px] ${consultation.status === ConsultationStatus.PENDING ? brandEventClassName : grayEventClassName}`}
                                                >
                                                    {/* 회원 이름은 API 값이라 칸 폭을 넘으면 말줄임한다 */}
                                                    <span className="min-w-0 truncate text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-extrabold">{consultation.center_user.name} / {FormatConsultationPurpose[consultation.purpose]}</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </>
    );
}
