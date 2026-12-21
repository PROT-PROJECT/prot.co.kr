'use client';

import {useState} from "react";
import Link from "next/link";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import {WorkoutStartModal} from "@/components/user/CheckInResultModals";
import HomeWorkoutBadge from "@/components/user/HomeWorkoutBadge";
import WorkoutTimerCard from "@/components/user/WorkoutTimerCard";
import {inverseTextClassName} from "@/components/user/WorkoutScreenParts";
import useMe from "@/hooks/useMe";
import useTodayWorkoutQuery, {todayWorkoutQueryKey} from "@/hooks/useTodayWorkoutQuery";
import useWorkoutQuery from "@/hooks/useWorkoutQuery";
import workoutsApi from "@/lib/api/workoutsApi";
import {requestWorkoutCheckIn} from "@/lib/util/beacon";
import {FormatWorkoutStatus, WorkoutStatus} from "@/enums/statuses";

const buttonTextClassName = 'text-center font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

export default function HomeWorkoutCard({className, serverTodayWorkout = null, serverMe = null}) {
    const queryClient = useQueryClient();
    const me = useMe(serverMe);
    const {data, isLoading, isError, dataUpdatedAt} = useTodayWorkoutQuery(serverTodayWorkout);
    const [isStartModalOpen, setIsStartModalOpen] = useState(false);

    const isStatusHidden = isLoading || isError;
    const endedWorkoutId = !isStatusHidden && data.status === WorkoutStatus.ENDED ? data.ended_workout_id : null;

    useWorkoutQuery(endedWorkoutId, {enabled: endedWorkoutId !== null});

    const startMutation = useMutation({
        mutationFn: () => workoutsApi.store(),
        onSuccess: async () => {
            requestWorkoutCheckIn();
            queryClient.invalidateQueries({queryKey: ['check-ins']});
            await queryClient.invalidateQueries({queryKey: todayWorkoutQueryKey});
            setIsStartModalOpen(true);
        },
    });

    const startModal = <WorkoutStartModal isOpen={isStartModalOpen} onClose={() => setIsStartModalOpen(false)}/>;

    if (!isStatusHidden && data.status === WorkoutStatus.IN_PROGRESS) {
        return (
            <>
                <WorkoutTimerCard workout={data.workout} measuredAt={dataUpdatedAt} className={className}/>
                {startModal}
            </>
        );
    }

    return (
        <>
            <section aria-busy={isLoading} className={`relative flex flex-col items-start overflow-hidden rounded-[var(--prot-shared-cornerradius-20,20px)] bg-[var(--prot-color-brand-primary)] p-[18px] shadow-[0px_10px_24px_0px_rgba(239,27,39,0.1)] dark:bg-[var(--prot-dark-background-secondary)] dark:shadow-none ${isLoading ? '[&>*]:invisible' : ''} ${className}`}>
                <div className="flex items-center justify-between gap-[12px] self-stretch">
                    <HomeWorkoutBadge label={isStatusHidden ? ' ' : FormatWorkoutStatus[data.status]} className={`-ml-[4.5px] gap-[var(--prot-shared-itemspacing-5,5px)] px-[var(--prot-shared-paddingleft-9,9px)] py-[var(--prot-shared-paddingtop-4,4px)] ${isStatusHidden ? 'invisible' : ''}`}/>
                    <span className="flex min-w-0 items-center gap-[4px]">
                        <Img className="flex-none" src="/images/user-workout/icon_pin.svg" width={10} height={14} alt=""/>
                        <span className={`min-w-0 truncate font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${inverseTextClassName}`}>{me.center.name}</span>
                    </span>
                </div>
                <p className="mt-[7.66px] max-w-full font-extrabold text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]">오늘도 득근하세요!</p>
                <p className="mt-[5.3px] max-w-full font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)] dark:opacity-85">탭하면 운동 시간을 기록할 수 있어요</p>
                <div className="mt-[28.04px] flex gap-[var(--prot-shared-itemspacing-8,8px)] self-stretch">
                    {endedWorkoutId !== null && (
                        <Link href={data.ended_workout_routine_id === null || data.ended_workout_has_types === 0 ? `/workout/record?workout_id=${endedWorkoutId}` : `/routine/workout?workout_id=${endedWorkoutId}`} className={`relative z-[1] flex h-[40px] min-w-px flex-[1_0_0] cursor-pointer items-center justify-center rounded-[100px] bg-[rgba(0,0,0,0.08)] px-[8px] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)] ${buttonTextClassName}`}>
                            기록 보기
                        </Link>
                    )}
                    <button
                        type="button"
                        onClick={() => startMutation.mutate()}
                        disabled={startMutation.isPending}
                        className={`flex h-[40px] min-w-px flex-[1_0_0] cursor-pointer items-center after:absolute after:inset-0 justify-center rounded-[100px] bg-[var(--prot-color-surface-default)] px-[8px] text-[color:var(--prot-light-brand-cta-accessible)] disabled:cursor-default dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-color-text-inverse)] ${buttonTextClassName}`}
                    >
                        운동 시작
                    </button>
                </div>
                <ThemeImg className="pointer-events-none absolute top-[118px] right-[26.545px] h-[19.455px] w-[74.455px] opacity-40" src="/images/user-home/deco_barbell.svg" darkSrc="/images/user-home/deco_barbell_dark.svg" width={74.4551} height={19.4551} alt=""/>
            </section>
            {startModal}
        </>
    );
}
