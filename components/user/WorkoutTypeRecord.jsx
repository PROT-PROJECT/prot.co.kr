'use client';

import {useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import {bottomButtonBarClassName} from "@/components/app/commonClassNames";
import {
    labelClassName,
    outlinedCardClassName,
    primaryTextClassName,
    secondaryTextClassName,
    titleSmallClassName,
    workoutMainClassName,
    workoutPrimaryButtonClassName,
} from "@/components/user/WorkoutScreenParts";
import useElapsedSeconds from "@/hooks/useElapsedSeconds";
import {todayWorkoutQueryKey} from "@/hooks/useTodayWorkoutQuery";
import useWorkoutQuery, {workoutQueryKey} from "@/hooks/useWorkoutQuery";
import workoutsApi from "@/lib/api/workoutsApi";
import {CHECK_IN_PATH} from "@/lib/util/constants";
import {formatWorkoutDuration} from "@/lib/util/utils";
import {FormatWorkoutType, FormatWorkoutTypeRange, WorkoutType} from "@/enums/types";

const workoutTypes = Object.values(WorkoutType);

const headingClassName = 'text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)]';

export default function WorkoutTypeRecord({workoutId}) {
    const {data: workout, isLoading, isError, dataUpdatedAt} = useWorkoutQuery(workoutId);

    if (isError) return null;

    if (isLoading) return <WorkoutTypeRecordSkeleton/>;

    return <WorkoutTypeForm workout={workout} measuredAt={dataUpdatedAt}/>;
}

function WorkoutTypeForm({workout, measuredAt}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [selectedTypes, setSelectedTypes] = useState(workout.types ?? []);
    const [isEmptyNoticeVisible, setIsEmptyNoticeVisible] = useState(false);

    const isRunning = workout.ended_at === null && workout.paused_at === null;
    const elapsedSeconds = useElapsedSeconds(workout.elapsed_seconds, measuredAt, isRunning);

    const recordMutation = useMutation({
        mutationFn: () => workoutsApi.record(workout.id, {types: selectedTypes}),
        onSuccess: (res) => {
            queryClient.setQueryData(workoutQueryKey(workout.id), res.data.data);
            queryClient.resetQueries({queryKey: todayWorkoutQueryKey});
            queryClient.invalidateQueries({queryKey: ['check-ins']});
            router.replace(CHECK_IN_PATH);
        },
    });

    const isSaving = recordMutation.isPending || recordMutation.isSuccess;

    const toggleType = (type) => {
        setSelectedTypes(types => (types.includes(type) ? types.filter(selectedType => selectedType !== type) : [...types, type]));
        setIsEmptyNoticeVisible(false);
    };

    const save = () => {
        if (selectedTypes.length === 0) {
            setIsEmptyNoticeVisible(true);
            return;
        }

        recordMutation.mutate();
    };

    return (
        <>
            <main className={workoutMainClassName}>
                <h2 className={`mt-[32px] font-bold ${headingClassName} ${primaryTextClassName}`}>오늘 어떤 운동 하셨나요?</h2>
                <p className={`mt-[7px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>오늘 운동한 부위나 운동 유형을 모두 선택해 주세요.</p>

                <div className={`mt-[25px] flex h-[72px] items-start justify-between gap-[12px] rounded-[16px] px-[14px] ${outlinedCardClassName}`}>
                    <span className={`mt-[23px] font-medium whitespace-nowrap ${labelClassName} ${secondaryTextClassName}`}>이번 운동 시간</span>
                    <span role="timer" className={`mt-[18px] font-bold tabular-nums whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{formatWorkoutDuration(elapsedSeconds)}</span>
                </div>

                <h3 className={`mt-[30px] font-bold whitespace-nowrap ${titleSmallClassName} ${primaryTextClassName}`}>운동 부위, 유형</h3>
                <ul className="mt-[17px] flex flex-col gap-[7px]">
                    {workoutTypes.map(type => (
                        <li key={type}>
                            <WorkoutTypeRow type={type} isSelected={selectedTypes.includes(type)} onToggle={() => toggleType(type)}/>
                        </li>
                    ))}
                </ul>

                {isEmptyNoticeVisible && (
                    <p role="alert" className={`mt-[25px] pl-[2px] font-bold text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] ${secondaryTextClassName}`}>운동 부위나 유형을 한 가지 이상 선택해 주세요.</p>
                )}
            </main>

            <div className={bottomButtonBarClassName}>
                <button type="button" onClick={save} disabled={isSaving} className={workoutPrimaryButtonClassName}>운동 기록 저장</button>
            </div>
        </>
    );
}

function WorkoutTypeRow({type, isSelected, onToggle}) {
    return (
        <button type="button" aria-pressed={isSelected} onClick={onToggle} className={`flex h-[50px] w-full cursor-pointer items-center gap-[6px] rounded-[12px] pr-[22px] pl-[14px] text-left ${outlinedCardClassName}`}>
            <span className={`flex-none font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{FormatWorkoutType[type]}</span>
            <span className={`min-w-0 flex-1 truncate font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>{FormatWorkoutTypeRange[type]}</span>
            {isSelected ? (
                <span aria-hidden="true" className="flex size-[26px] flex-none items-center justify-center rounded-[13px] bg-[var(--prot-color-brand-primary)] font-bold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)]">✓</span>
            ) : (
                <span aria-hidden="true" className="size-[26px] flex-none rounded-[13px] border border-[#e8e8e8] dark:border-[var(--prot-dark-border-default)]"/>
            )}
        </button>
    );
}

function WorkoutTypeRecordSkeleton() {
    return (
        <main aria-busy="true" className={workoutMainClassName}>
            <Skeleton className="mt-[36px] h-[24px] w-[220px] rounded-[6px]"/>
            <Skeleton className="mt-[14px] h-[14px] w-[260px] rounded-[4px]"/>
            <Skeleton className="mt-[28px] h-[72px] w-full rounded-[16px]"/>
            <Skeleton className="mt-[33px] h-[20px] w-[110px] rounded-[4px]"/>
            <div className="mt-[20px] flex flex-col gap-[7px]">
                {workoutTypes.map(type => <Skeleton key={type} className="h-[50px] w-full rounded-[12px]"/>)}
            </div>
        </main>
    );
}
