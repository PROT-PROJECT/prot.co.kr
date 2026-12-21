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

export const lessonRecordsQueryKey = ['trainer', 'lesson-records'];

const listClassName = 'mt-[20px] flex flex-col gap-[8px]';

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

function RecordDateTitle({date, centerName}) {
    return (
        <div className={`flex items-center justify-between gap-[12px] ${centerName === null ? 'mt-[12px]' : ''}`}>
            <h3 className={`font-bold whitespace-nowrap ${titleSmallClassName} ${primaryTextClassName}`}>{formatMonthDay(date)}</h3>
            {centerName !== null && <span className={`min-w-0 truncate font-medium ${captionClassName} ${secondaryTextClassName}`}>{centerName}</span>}
        </div>
    );
}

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

const hasUnconfirmedRecord = (data) => findFirstInPages(data, record => record.record_status === LessonRecordStatus.UNCONFIRMED) !== undefined;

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

    const orderedSelectedIds = records === undefined ? [] : records.pages.flatMap(page => page.data.map(record => record.id)).filter(id => selectedIds.includes(id));
    const writeSelected = () => router.push(`${LESSON_RECORD_WRITE_PATH}?lesson_ids=${orderedSelectedIds.join(',')}`);

    const renderList = () => {
        if (isChecked && !hasCenter) return <NoCenterNotice className="mt-[40px]"/>;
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
