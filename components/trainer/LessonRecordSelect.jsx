'use client';

import {useState} from "react";
import {useRouter} from "next/navigation";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import {
    LessonRecordBottomBar,
    LessonRecordCheckbox,
    LessonRecordIntro,
    bodySmallClassName,
    captionClassName,
    primaryTextClassName,
    recordCardClassName,
    recordContentClassName,
    recordDisabledButtonClassName,
    recordPrimaryButtonClassName,
    secondaryTextClassName,
    titleSmallClassName,
} from "@/components/trainer/LessonRecordParts";
import {FormatLessonRecordStatus, LessonRecordStatus} from "@/enums/types";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {LESSON_RECORD_WRITE_PATH} from "@/lib/util/constants";
import {findFirstInPages, formatBookingTimeRange, formatDate, formatMonthDay, getNextPageParam, getTotal} from "@/lib/util/utils";

/*
 * 트레이너앱 지난 수업 기록 (작성할 수업 선택). Figma 수정본 지난 수업 일지 · 작성할 수업 선택(1005:7633), 다크(1005:7718) 390x844 기준
 * 목록은 GET /api/trainer/lesson-records: 예약 시간이 끝나도록 시작하지 않은 수업(진행 확인 필요), 끝났는데 일지를 저장하지 않은 수업(일지 미작성, 임시저장이 있으면 임시저장)이다
 *   예약 시각이 최근인 수업부터 날짜별로 묶고, 첫 묶음 날짜 옆에 지금 센터 이름을 쓴다 (Figma 는 첫 묶음에만 센터 이름이 있다)
 *   예약 시간은 '14:00 - 15:00' 이다 (Figma 긴 줄표는 ' - ', 연동-6). 진행 확인이 필요한 수업이 있을 때만 아래 안내('진행 확인이 필요한 수업')를 둔다
 * 행을 누르면 고르고 다시 누르면 푼다. Figma 처럼 처음에는 아무것도 고르지 않은 채로 시작하고, 고른 수가 0 이면 [선택한 0건 작성]을 누를 수 없다
 * [선택한 N건 작성]은 고른 수업을 목록 순서대로 수업 일지 작성(/trainer/lessons/records/write?lesson_ids=)으로 넘긴다
 * 들어오는 곳: 홈 오늘의 일정 [지난 수업 기록], 회원 상세 오늘의 PT 의 예약 시간이 지났어요 모달 [지난 수업 기록]. 뒤로가기는 기록이 없으면 홈으로 간다
 * 기록할 수업이 없으면 '기록할 지난 수업이 없어요' 한 줄이다 (Figma 에 없는 모습)
 * 시간이 지나면 진행 확인이 필요한 수업이 늘어나서 들어올 때마다 다시 받는다 (staleTime 0)
 */

export const lessonRecordsQueryKey = ['trainer', 'lesson-records'];

const listClassName = 'mt-[20px] flex flex-col gap-[8px]';

// 수업 행 한 줄 (Figma 정태호 회원 · 진행 확인 필요 1005:7699)
function RecordRow({record, isChecked, onToggle}) {
    return (
        <button type="button" role="checkbox" aria-checked={isChecked} onClick={onToggle} className={`flex w-full cursor-pointer items-center gap-[12px] text-left ${recordCardClassName}`}>
            <LessonRecordCheckbox isChecked={isChecked}/>
            <span className="flex min-w-0 flex-1 flex-col gap-[4px]">
                <span className={`flex min-w-0 font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>
                    <span className="min-w-0 truncate">{record.center_user.name}</span>
                    <span className="flex-none whitespace-pre"> 회원</span>
                </span>
                <span className={`font-medium ${captionClassName} ${secondaryTextClassName}`}>{formatBookingTimeRange(record)}</span>
            </span>
            <span className={`flex-none rounded-[6px] px-[8px] py-[3px] font-medium whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>{FormatLessonRecordStatus[record.record_status]}</span>
        </button>
    );
}

// 날짜 묶음 제목. centerName: 첫 묶음에만 쓰는 지금 센터 이름 (첫 묶음이 아니면 null). 묶음 사이는 Figma 처럼 20px 다 (행 간격 8px + 12px)
function RecordDateTitle({date, centerName}) {
    return (
        <div className={`flex items-center justify-between gap-[12px] ${centerName === null ? 'mt-[12px]' : ''}`}>
            <h3 className={`font-bold whitespace-nowrap ${titleSmallClassName} ${primaryTextClassName}`}>{formatMonthDay(date)}</h3>
            {centerName !== null && <span className={`min-w-0 truncate font-medium ${captionClassName} ${secondaryTextClassName}`}>{centerName}</span>}
        </div>
    );
}

// 날짜 묶음이 시작하는 행 id. 쪽이 바뀌어도 같은 날짜면 묶음을 잇는다
const getGroupStartIds = (data) => {
    const groupStartIds = new Set();
    let previousDate = null;
    data.pages.forEach(page => page.data.forEach(record => {
        const date = formatDate(record.scheduled_started_at);
        if (date !== previousDate) groupStartIds.add(record.id);
        previousDate = date;
    }));

    return groupStartIds;
};

// 받은 수업 가운데 진행 확인이 필요한 수업이 있는지
const hasUnconfirmedRecord = (data) => findFirstInPages(data, record => record.record_status === LessonRecordStatus.UNCONFIRMED) !== undefined;

// 받기 전 자리. 첫 묶음 제목과 행 두 개를 같은 크기의 상자로 그린다
function RecordListSkeleton() {
    return (
        <div aria-busy="true" className={listClassName}>
            <Skeleton className="my-[4px] h-[18px] w-[70px] rounded-[4px]"/>
            {[1, 2].map(key => (
                <div key={key} className={`flex items-center gap-[12px] ${recordCardClassName}`}>
                    <Skeleton className="size-[20px] rounded-full"/>
                    <span className="flex flex-1 flex-col gap-[4px]">
                        <Skeleton className="my-[3px] h-[14px] w-[70px] rounded-[4px]"/>
                        <Skeleton className="my-[3px] h-[12px] w-[90px] rounded-[4px]"/>
                    </span>
                </div>
            ))}
        </div>
    );
}

export default function LessonRecordSelect() {
    const router = useRouter();
    const {user: me, isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const [selectedIds, setSelectedIds] = useState([]);
    const {data: records, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: lessonRecordsQueryKey,
        queryFn: ({pageParam}) => trainerLessonsApi.records({page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: canLoadCenterData,
        staleTime: 0,
    });

    const toggleRecord = (recordId) => setSelectedIds(ids => (ids.includes(recordId) ? ids.filter(id => id !== recordId) : [...ids, recordId]));

    // 고른 수업 가운데 지금 받은 목록에 있는 것만 목록 순서대로 센다 (고른 순서가 아니다). 여러 쪽에 걸친 순서를 보려고 id 만 이어 붙인다
    // 앱 복귀 등으로 다시 받은 목록에서 빠진 수업(그사이 다른 화면에서 기록함)은 버튼 건수와 넘기는 수업에서 뺀다
    const orderedSelectedIds = records === undefined ? [] : records.pages.flatMap(page => page.data.map(record => record.id)).filter(id => selectedIds.includes(id));
    const writeSelected = () => router.push(`${LESSON_RECORD_WRITE_PATH}?lesson_ids=${orderedSelectedIds.join(',')}`);

    const renderList = () => {
        // 근무 중인 센터가 없으면 서버가 거절해서 부르지 않고 다른 목록 화면과 같은 안내와 헬스장 추가하기 링크를 둔다 (확정된 것 트레이너연동-6, 사용자 지시 12-11)
        if (isChecked && !hasCenter) return <NoCenterNotice className="mt-[40px]"/>;
        // 불러오기 실패 문구는 axiosInstance 가 띄운다. 센터를 확인하기 전에도 자리를 그린다
        if (records === undefined) return isError ? null : <RecordListSkeleton/>;
        if (getTotal(records) === 0) return <EmptyNotice className="mt-[40px]">기록할 지난 수업이 없어요</EmptyNotice>;

        const groupStartIds = getGroupStartIds(records);
        const firstRecordId = records.pages[0].data[0].id;

        return (
            <>
                <ul className={listClassName}>
                    <InfiniteList data={records} renderer={record => (
                        <li key={record.id} className="contents">
                            {groupStartIds.has(record.id) && <RecordDateTitle date={record.scheduled_started_at} centerName={record.id === firstRecordId ? me.center.name : null}/>}
                            <RecordRow record={record} isChecked={selectedIds.includes(record.id)} onToggle={() => toggleRecord(record.id)}/>
                        </li>
                    )}/>
                </ul>
                <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
                {hasUnconfirmedRecord(records) && (
                    <div className={`mt-[20px] flex flex-col gap-[6px] ${bodySmallClassName}`}>
                        <p className={`font-semibold ${primaryTextClassName}`}>진행 확인이 필요한 수업</p>
                        <p className={`font-normal whitespace-pre-line ${secondaryTextClassName}`}>{'시작 기록이 없는 예약이에요.\n실제로 진행한 수업인지 먼저 확인해 주세요.'}</p>
                    </div>
                )}
            </>
        );
    };

    return (
        <>
            <main className={recordContentClassName}>
                <LessonRecordIntro title="어떤 수업을 기록할까요?" description="시간이 지난 예약 중 일지가 남은 수업을 선택하세요."/>
                {renderList()}
            </main>

            <LessonRecordBottomBar notice="선택한 수업마다 일지를 따로 작성해요.">
                {orderedSelectedIds.length > 0 && !isLoading ? (
                    <button type="button" onClick={writeSelected} className={recordPrimaryButtonClassName}>{`선택한 ${orderedSelectedIds.length}건 작성`}</button>
                ) : (
                    <button type="button" disabled className={recordDisabledButtonClassName}>선택한 0건 작성</button>
                )}
            </LessonRecordBottomBar>
        </>
    );
}
