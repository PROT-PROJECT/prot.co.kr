'use client';

import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import useDragScroll from "@/hooks/useDragScroll";
import {captionClassName, labelClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import ownerDashboardApi from "@/lib/api/owner/ownerDashboardApi";
import {formatMinutesOfDay, getMinutesOfDay} from "@/lib/util/utils";

/*
 * 대시보드(1:88) 트레이너 일일 PT 시간표. Figma 수정본 860:7697 (PROT / 트레이너 일일 PT 시간표 / Light 860:7508), 다크 860:7998
 * 시각을 세로축, 트레이너를 열로 놓은 오늘 하루 표다. 근무 구간(회색)은 오늘 열리는 가능시간이고, 수업은 시작 시각에 완료(✓ 흰 칸)와 예약(분홍 칸)으로 그린다
 * 행: GET /api/owner/dashboard/trainer-timetable (03, Figma 수정본 12-04). 지금 센터에서 오늘 근무하거나 수업(취소 제외)이 있는 트레이너마다 한 열이다
 *   제목 줄 오른쪽은 '수업 트레이너 N명 · PT N건'(오늘 수업이 있는 트레이너 수, 오늘 수업 수. 시안 20), 범례는 완료 수와 나머지(예약) 수다
 *   열 아래 시간은 그 트레이너의 첫 근무(근무가 없으면 첫 수업) 시작과 마지막 끝이다
 * 시각 축은 Figma 대로 08:00 ~ 22:00 이고, 그보다 이르거나 늦은 근무, 수업이 있으면 그 시각을 담는 짝수 시까지 늘린다. 2시간마다 글자와 진한 선, 그 사이 시는 옅은 선이다
 * 수업 칸은 글자 한 줄(18px)이라 시작이 50분보다 가까운 수업(30분 수업 등)은 겹친다. 겹치면 뒤 수업 칸을 앞 칸 바로 아래(1px)로 내리고, 축 끝 가까이 시작해 표 아래로 나가는 칸이 있으면 표를 그만큼 늘린다
 * Figma 는 다섯 열이 표 폭(475px)을 95px 씩 나눈다. 다섯 명까지는 열이 표 폭을 나눠 가져(화면이 좁으면 95px 보다 좁아진다) 넘기지 않고,
 *   여섯 명부터는 열을 95px 로 두고 열 부분만 가로로 넘긴다. 카드 안이라 넘길 수 있는 표인지 알기 어려워 얇은 스크롤바를 보이고 마우스로도 끈다 (퍼블리싱 결정 대표웹.md)
 * 받기 전에는 표 자리에 스켈레톤을 두고, 근무나 수업이 있는 트레이너가 없으면 표 자리에 안내 한 줄을 둔다. 받지 못하면 그 자리를 비운다 (안내는 axiosInstance 가 띄운다)
 * 다크 시안의 제목 줄 아래 글자는 밝은 시안과 문구가 달라 밝은 시안 문구에 다크 색을 쓴다
 */

// 한 시간 높이(px). Figma 는 2시간마다 43px 이다
const hourHeight = 21.5;

// 표 위 트레이너 이름, 근무 시간 줄 높이. 첫 시각선(08:00)이 표 위에서 57px 아래다
const headerHeight = 57;

// 시각 글자 칸 폭. 트레이너 열은 이 칸 오른쪽에서 시작한다
const timeAxisWidth = 46;

// Figma 시각 축 (08:00 ~ 22:00)
const defaultStartHour = 8;
const defaultEndHour = 22;

// 트레이너 열 최소 폭 (Figma 다섯 열이 475px 을 나눈 95px)과 넘기지 않고 표 폭을 나눠 갖는 열 수
const minColumnWidth = 95;
const maxFittedColumnCount = 5;

// 수업 칸 높이(caption 줄 18px)와 시작 시각 선에서 떨어진 거리
const lessonChipHeight = 18;
const lessonChipOffset = 1.75;

const borderLineClassName = 'bg-[var(--prot-color-border-default)] dark:bg-[var(--prot-dark-border-default)]';

// 근무 구간, 수업이 모두 들어가는 시각 축 [시작 시, 끝 시]. 2시간마다 글자를 두어 짝수 시로 맞춘다
const getHourRange = (trainers) => {
    const times = trainers.flatMap(trainer => [...trainer.work_hours, ...trainer.lessons]);
    const earliestMinutes = Math.min(defaultStartHour * 60, ...times.map(time => getMinutesOfDay(time.start_time)));
    const latestMinutes = Math.max(defaultEndHour * 60, ...times.map(time => getMinutesOfDay(time.end_time)));
    const startHour = Math.floor(earliestMinutes / 60);
    const endHour = Math.min(Math.ceil(latestMinutes / 60), 24);

    return [startHour - (startHour % 2), endHour + (endHour % 2)];
};

// 열 아래 시간 '09:00–13:00'. 근무가 없으면 수업 시간으로 센다
const getColumnHours = (trainer) => {
    const times = trainer.work_hours.length > 0 ? trainer.work_hours : trainer.lessons;
    const startTimes = times.map(time => time.start_time).sort();
    const endTimes = times.map(time => time.end_time).sort();

    return `${startTimes[0]}–${endTimes[endTimes.length - 1]}`;
};

export default function DashboardTimetableCard() {
    // 대표 웹 쿼리는 늘 새로 받는다 (app/owner/layout.jsx staleTime 0). 오늘 수업이 끝나거나 생기면 바뀐다
    const {data, isLoading} = useQuery({
        queryKey: ['owner', 'dashboard', 'trainer-timetable'],
        queryFn: () => ownerDashboardApi.trainerTimetable().then(response => response.data.data),
    });

    return (
        // Figma 카드는 다른 대시보드 카드와 달리 16px 모서리에 border default 테두리, 그림자가 없다
        <section className="flex min-w-0 flex-col rounded-[16px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] pt-[15px] pr-[23px] pb-[17px] pl-[21px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
            {/* 좁은 창에서는 오른쪽 문구가 다음 줄로 내려간다 */}
            <div className="flex flex-wrap items-start justify-between gap-x-[12px]">
                <h2 className={`min-w-0 truncate font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>트레이너 일일 PT 시간표</h2>
                {isLoading && <Skeleton className="mt-[7px] h-[14px] w-[110px] flex-none rounded-[4px]"/>}
                {data !== undefined && (
                    <p className={`mt-[4px] flex-none font-semibold whitespace-nowrap ${labelClassName} ${primaryTextClassName}`}>{`소속 ${data.trainer_count}명 · 수업 트레이너 ${data.trainers.filter(trainer => trainer.lessons.length > 0).length}명 · PT ${data.lesson_count}건`}</p>
                )}
            </div>

            {/* 표 자리는 Figma 표 높이(376px)를 최소로 둔다 */}
            <div className="mt-[39px] mr-[-2px] min-h-[376px]">
                {isLoading && <Skeleton className="h-[376px] rounded-[8px]"/>}
                {data !== undefined && data.trainers.length === 0 && <EmptyNotice className="pt-[20px]">오늘 근무하거나 수업이 있는 트레이너가 없어요</EmptyNotice>}
                {data !== undefined && data.trainers.length > 0 && <Timetable trainers={data.trainers}/>}
            </div>

            <div className={`mt-[5px] mr-[-2px] h-px ${borderLineClassName}`}/>
            {/* 범례. Figma 글자 자리(0, 104, 198px)대로 둔다 */}
            <div className={`mt-[13px] flex h-[20px] items-start font-medium whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>
                <span className="flex w-[104px] items-center gap-[6px]">
                    <span className="mt-[4px] size-[12px] flex-none self-start rounded-[2px] bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[var(--prot-dark-surface-elevated)]"/>
                    근무 시간
                </span>
                <span className="flex w-[94px] gap-[8px]">
                    <span>✓</span>
                    {data === undefined ? '완료' : `완료 ${data.completed_count}건`}
                </span>
                <span className="flex items-center gap-[6px]">
                    <span className="mt-[4px] size-[12px] flex-none self-start rounded-[4px] bg-[var(--prot-color-brand-primary-alpha-8)] dark:bg-[var(--prot-dark-brand-tint)]"/>
                    {data === undefined ? '예약' : `예약 ${data.lesson_count - data.completed_count}건`}
                </span>
            </div>
        </section>
    );
}

// 수업 칸 바탕. 완료는 Figma 대로 근무 구간(회색) 위의 흰 칸이고, 근무 구간 밖(휴직, 퇴사 트레이너나 가능시간 밖 수업)은 카드 바탕과 같은 흰색이라 근무 구간 색으로 그린다
const getLessonChipColorClassName = (trainer, lesson) => {
    if (lesson.is_completed !== 1) return 'bg-[var(--prot-color-brand-primary-alpha-8)] dark:bg-[var(--prot-dark-brand-tint)]';

    const startMinutes = getMinutesOfDay(lesson.start_time);
    const isInWorkHours = trainer.work_hours.some(workHour => getMinutesOfDay(workHour.start_time) <= startMinutes && startMinutes < getMinutesOfDay(workHour.end_time));

    return isInWorkHours
        ? 'bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-border-default)]'
        : 'bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[var(--prot-dark-border-default)]';
};

function Timetable({trainers}) {
    const dragScrollRef = useDragScroll();
    const [startHour, endHour] = getHourRange(trainers);
    const hours = Array.from({length: endHour - startHour + 1}, (_, index) => startHour + index);
    // 그 시각의 표 위 높이 (분)
    const getTop = (minutes) => headerHeight + (minutes - startHour * 60) * hourHeight / 60;
    const gridHeight = getTop(endHour * 60);
    // 열마다 수업 칸 위치. 앞 칸과 겹치면 앞 칸 바로 아래로 내린다 (수업은 시작 순으로 온다)
    const lessonTopsByTrainer = trainers.map(trainer => trainer.lessons.reduce((tops, lesson) => {
        const timeTop = getTop(getMinutesOfDay(lesson.start_time)) + lessonChipOffset;
        const previousBottom = tops.length === 0 ? -Infinity : tops[tops.length - 1] + lessonChipHeight + 1;
        return [...tops, Math.max(timeTop, previousBottom)];
    }, []));
    const lastChipBottom = Math.max(0, ...lessonTopsByTrainer.flat().map(top => top + lessonChipHeight));
    // 마지막 시각 글자(18px 줄)의 아래 절반과 마지막 수업 칸까지 담는다
    const tableHeight = Math.max(gridHeight + 9, lastChipBottom + 1);
    const isScrollable = trainers.length > maxFittedColumnCount;

    return (
        // 높이는 시각 칸과 열 표에 따로 준다. 열을 넘기는 부분의 높이를 비워 두어, 스크롤바가 열 표를 가리지 않고 그 아래에 붙는다
        <div className="relative flex items-start">
            {/* 시각 글자 칸 */}
            <div className={`relative flex-none font-medium ${captionClassName} ${secondaryTextClassName}`} style={{width: `${timeAxisWidth}px`, height: `${tableHeight}px`}}>
                <span className="absolute top-[8px] left-0">시각</span>
                {hours.filter(hour => hour % 2 === 0).map(hour => (
                    <span key={hour} className="absolute left-0" style={{top: `${getTop(hour * 60) - 9}px`}}>{formatMinutesOfDay(hour * 60)}</span>
                ))}
            </div>

            {/* 트레이너 열. 열이 많으면 이 부분만 가로로 넘긴다 (세로로는 넘기지 않는다) */}
            <div ref={dragScrollRef} className="relative min-w-0 flex-1 overflow-x-auto overflow-y-hidden [scrollbar-width:thin]">
                <div
                    className="relative grid"
                    style={isScrollable
                        ? {height: `${tableHeight}px`, gridTemplateColumns: `repeat(${trainers.length}, minmax(${minColumnWidth}px, 1fr))`, minWidth: `${trainers.length * minColumnWidth}px`}
                        : {height: `${tableHeight}px`, gridTemplateColumns: `repeat(${trainers.length}, minmax(0, 1fr))`}}
                >
                    {/* 시각선. 2시간마다 진한 선, 그 사이 시는 옅은 선. Figma 처럼 근무 구간 위, 수업 칸 아래에 그린다 */}
                    {hours.map(hour => (
                        <span key={hour} className={`pointer-events-none absolute inset-x-0 z-[1] h-px ${borderLineClassName} ${hour % 2 === 0 ? '' : 'opacity-40'}`} style={{top: `${getTop(hour * 60)}px`}}/>
                    ))}

                    {trainers.map((trainer, trainerIndex) => (
                        <div key={trainer.trainer_id} className="relative min-w-0">
                            {/* 이름, 근무 시간은 열 가운데에 두고 길면 말줄임한다 */}
                            <p className={`absolute inset-x-[4px] top-px truncate text-center font-bold ${labelClassName} ${primaryTextClassName}`}>{trainer.name}</p>
                            <p className={`absolute inset-x-[4px] top-[25px] truncate text-center font-normal ${captionClassName} text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{getColumnHours(trainer)}</p>

                            {/* 열 구분선 (첫 열 왼쪽은 시각 칸이라 없다) */}
                            {trainerIndex > 0 && <span className={`absolute left-0 z-[1] w-px opacity-50 ${borderLineClassName}`} style={{top: `${headerHeight}px`, height: `${gridHeight - headerHeight}px`}}/>}

                            {trainer.work_hours.map(workHour => (
                                <span
                                    key={`${workHour.start_time}-${workHour.end_time}`}
                                    className="absolute inset-x-[2px] rounded-[3px] bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[var(--prot-dark-surface-elevated)]"
                                    style={{top: `${getTop(getMinutesOfDay(workHour.start_time))}px`, height: `${(getMinutesOfDay(workHour.end_time) - getMinutesOfDay(workHour.start_time)) * hourHeight / 60}px`}}
                                />
                            ))}

                            {/* 수업은 시작 시각 선 바로 아래(1.75px)에 한 줄 칸으로 둔다 */}
                            {trainer.lessons.map((lesson, lessonIndex) => (
                                <span
                                    key={lesson.id}
                                    className={`absolute inset-x-[3px] z-[2] flex items-center justify-center gap-[3px] rounded-[4px] px-[5px] whitespace-nowrap ${captionClassName} ${getLessonChipColorClassName(trainer, lesson)}`}
                                    style={{top: `${lessonTopsByTrainer[trainerIndex][lessonIndex]}px`}}
                                >
                                    {lesson.is_completed === 1 && <span aria-label="완료" className={`font-bold ${secondaryTextClassName}`}>✓</span>}
                                    <span className={`font-semibold ${primaryTextClassName}`}>{lesson.start_time}</span>
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
