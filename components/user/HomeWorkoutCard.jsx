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
import {getWorkoutRecordPath} from "@/lib/util/workout";
import {FormatWorkoutStatus, WorkoutStatus} from "@/enums/statuses";

/*
 * 회원 홈 운동 카드. GET /api/workouts/today 의 오늘 운동 상태(status)로 그린다 (정해야할것 03-C)
 * 운동 중이면 Figma 수정본 운동 타이머 진행 중(1:6616) 카드로 바꿔 운동 시간, 일시정지, 운동 종료를 보여 준다 (WorkoutTimerCard)
 * 운동 전, 운동 완료는 수정본 홈_회원(1:5768) 운동 카드(31:50220, 다크 31:22660)에 뱃지 글자만 바꾼다 (Figma 에는 '운동 전' 모습만 있다, 사용자 결정 11-23)
 *   수정본은 인사말 줄이 없어지고 지금 센터 이름이 카드 오른쪽 위로 들어왔다 (내 정보의 center.name, 길면 말줄임)
 * [운동 시작] 은 Figma 대로 운동 시작 모달(1:7406)을 띄운다. 루틴 없이 운동 시간을 재기 시작하고(POST /api/workouts, routine_id 없이) 모달은 3초 뒤 닫힌다 (사용자 지시 12-22)
 *   오늘 진행 중인 운동이 있으면 서버가 그 운동을 돌려준다
 *   시작한 뒤 센터 비콘이 잡히면 출석(체크인)도 남긴다 (고객 요청, 사용자 결정 12-15, AppBeaconCheckIn). 비콘이 없는 센터는 QR 로 따로 출석한다
 *   시작한 뒤에는 오늘 운동을 다시 받아 카드가 운동 타이머 카드로 바뀐 다음 모달을 띄운다
 *   모달은 카드가 바뀌어도 남게 이 컴포넌트가 그린다
 *   카드 아무 곳이나 눌러도 [운동 시작] 과 같이 시작한다. 카드 문구 '탭하면 운동 시간을 기록할 수 있어요' 대로다 (사용자 지시 12-11, 확정된 것 회원-28)
 *   [운동 시작] 의 누르는 영역(after)을 카드 전체로 넓혀 버튼은 하나로 두고, [기록 보기] 는 그 위에 올려 따로 눌린다
 * 받기 전에는 카드의 빨간 바탕만 그리고 안의 글자와 [운동 시작] 을 숨긴다. 운동 중이면 받은 뒤 타이머 카드로 바뀌어서, 그 전에 [운동 시작] 이 보였다 바뀌지 않게 한다
 * 실패했을 때는 뱃지만 숨기고 나머지는 그려서 [운동 시작] 을 누를 수 있게 둔다. 실패 문구는 axiosInstance 가 알림으로 띄운다
 * 운동 완료면 [운동 시작] 왼쪽에 [기록 보기] 를 두어 오늘 마지막에 끝낸 운동의 기록으로 간다 (사용자 지시 11-24)
 *   루틴으로 한 운동은 그 루틴 진행 기록(WorkoutRecord), 루틴 없이 한 운동은 저장한 운동 부위, 유형과 운동 시간이 보이는 운동 기록(/workout/record)이다 (ended_workout_routine_id)
 *   루틴 운동도 마지막 세트 뒤 운동 기록에서 부위, 유형을 저장하지 않고 나왔으면(ended_workout_has_types 0) 운동 기록으로 가서 다시 남긴다 (체크인 최근 출석의 부위 칩)
 *   체크인 최근 출석은 출석한 날에만 그날 운동이 보여서, 출석하지 않은 날의 운동도 볼 수 있게 운동 기록으로 보낸다 (비콘이 잡히지 않았거나 QR 을 찍지 않은 날은 출석 없이 운동만 남는다)
 *   Figma 에 없는 버튼이라 운동 타이머 카드(1:6616)의 왼쪽 보조 버튼([일시정지]) 모양을 쓴다
 * 홈 페이지가 서버에서 오늘 운동과 내 정보를 미리 받아(SSR) 넘기면 받기 전 숨김 없이 서버에서부터 그린다
 * className: 홈 안 자리 (위 간격), serverTodayWorkout: 서버 컴포넌트가 받은 오늘 운동과 받은 시각 ({data, fetchedAt}). 서버에서 받지 못했으면 null
 * serverMe: 서버 컴포넌트가 받은 내 정보 (센터 이름). 서버에서 받지 못했으면 null
 */

const buttonTextClassName = 'text-center font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

export default function HomeWorkoutCard({className, serverTodayWorkout = null, serverMe = null}) {
    const queryClient = useQueryClient();
    const me = useMe(serverMe);
    const {data, isLoading, isError, dataUpdatedAt} = useTodayWorkoutQuery(serverTodayWorkout);
    const [isStartModalOpen, setIsStartModalOpen] = useState(false);

    const isStatusHidden = isLoading || isError;
    const endedWorkoutId = !isStatusHidden && data.status === WorkoutStatus.ENDED ? data.ended_workout_id : null;

    // 운동 완료면 [기록 보기] 가 갈 끝난 운동을 홈에 있는 동안 받아 둔다 (루틴 진행 기록과 운동 기록이 같은 운동 진행 상황을 쓴다)
    // 루틴 진행 기록은 받기 전에 진행 중 화면 모양의 스켈레톤을 그려서, 받아 두지 않으면 진행 화면 모양이 보였다가 기록 화면으로 바뀐다
    useWorkoutQuery(endedWorkoutId, {enabled: endedWorkoutId !== null});

    // 운동 시작. 오늘 운동을 다시 받아(운동 타이머 카드로 바뀐다) 모달을 띄운다. 루틴 없이 시작해서 서버가 끝내는 운동이 없어 다른 운동 캐시는 그대로 둔다
    // 다시 받을 때까지 버튼을 누를 수 없다 (onSuccess 가 끝날 때까지 isPending)
    // 센터 비콘이 잡히면 출석도 남기게 요청해두고(AppBeaconCheckIn), 서버가 30분 안에 퇴장한 출석을 이어갔을 수 있어 체크인 출석도 다시 받는다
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

    // 받은 시각(dataUpdatedAt)부터 운동 시간을 1초씩 더한다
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
            {/* PROT / Card (Kind=Content 42). 바탕은 Figma 의 번지는 그라데이션을 그대로 뽑은 작은 그림을 늘려 깐다. 다크 시안은 그림자가 없다 */}
            <section aria-busy={isLoading} className={`relative flex flex-col items-start overflow-hidden rounded-[var(--prot-shared-cornerradius-20,20px)] bg-[var(--prot-color-brand-primary)] bg-[url('/images/user-home/bg_workout_card.png')] bg-[length:100%_100%] p-[18px] shadow-[0px_10px_24px_0px_rgba(239,27,39,0.1)] dark:bg-[var(--prot-dark-background-secondary)] dark:bg-[url('/images/user-home/bg_workout_card_dark.png')] dark:shadow-none ${isLoading ? '[&>*]:invisible' : ''} ${className}`}>
                {/* 오늘 운동 상태 뱃지(운동 전, 운동 완료)와 지금 센터 이름. Figma 센터 이름은 카드 오른쪽에서 18px, 위에서 21px 에 있다 */}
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
                    {/* 카드 전체로 넓힌 [운동 시작] 의 누르는 영역보다 위에 둔다 (relative z-[1]) */}
                    {endedWorkoutId !== null && (
                        <Link href={getWorkoutRecordPath({id: endedWorkoutId, routine_id: data.ended_workout_routine_id, has_types: data.ended_workout_has_types})} className={`relative z-[1] flex h-[40px] min-w-px flex-[1_0_0] cursor-pointer items-center justify-center rounded-[100px] bg-[rgba(0,0,0,0.08)] px-[8px] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)] ${buttonTextClassName}`}>
                            기록 보기
                        </Link>
                    )}
                    {/* 누르는 영역(after)을 카드(section 의 relative) 전체로 넓힌다. 버튼 자체는 relative 를 두지 않는다 */}
                    <button
                        type="button"
                        onClick={() => startMutation.mutate()}
                        disabled={startMutation.isPending}
                        className={`flex h-[40px] min-w-px flex-[1_0_0] cursor-pointer items-center after:absolute after:inset-0 justify-center rounded-[100px] bg-[var(--prot-color-surface-default)] px-[8px] text-[color:var(--prot-light-brand-cta-accessible)] disabled:cursor-default dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-color-text-inverse)] ${buttonTextClassName}`}
                    >
                        운동 시작
                    </button>
                </div>
                {/* 장식 그림은 카드 누르기를 가리지 않게 누름을 통과시킨다 */}
                <ThemeImg className="pointer-events-none absolute top-[118px] right-[26.545px] h-[19.455px] w-[74.455px] opacity-40" src="/images/user-home/deco_barbell.svg" darkSrc="/images/user-home/deco_barbell_dark.svg" width={74.4551} height={19.4551} alt=""/>
            </section>
            {startModal}
        </>
    );
}
