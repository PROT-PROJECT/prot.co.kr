'use client';

import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import {LessonStatus} from "@/enums/statuses";
import useTrainerHomeQuery from "@/hooks/useTrainerHomeQuery";
import {useState} from "react";
import {useRouter, useSearchParams} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {routineStartButtonClassName} from "@/components/app/RoutineList";
import LessonStartMissedModal from "@/components/trainer/LessonStartMissedModal";
import TrainerRoutineList from "@/components/trainer/TrainerRoutineList";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";

/*
 * 트레이너앱 수업 루틴 선택의 카드 목록. 그 회원에게 저장한 일지만 고른다 (GET /api/trainer/routines?is_draft=0, 설계 08 화면별 API 57)
 * 시작할 수업은 주소의 ?lesson= 이다 (회원 상세 오늘의 PT 카드의 지금 시작하기가 실어 보낸다)
 * 수업 시작: PATCH /api/trainer/lessons/{id}/start (routine_id) 뒤 수업 진행 중(/trainer/lessons/{id})으로 기록을 바꿔 간다 (뒤로가기로 이 화면에 돌아오지 않게)
 *   수업 상태가 바뀌어 수업(['trainer', 'lessons']), 회원 상세의 오늘의 PT(['trainer', 'users']), 홈 요약(['trainer', 'home'])을 무효화한다
 *   예정된 수업이 아니거나 오늘 수업이 아니면, 이미 진행 중인 다른 수업이 있으면 서버가 거절하고 그 문구가 알림으로 뜬다
 *   누를 때 수업을 다시 받아 예약 시간이 끝나도록 시작하지 않은 수업(is_start_missed)이면 시작하지 않고 예약 시간이 지났어요 모달을 띄운다 (Figma 수정본 1005:22271)
 *     회원 상세를 연 채로 예약 시간이 지나면 오늘의 PT 카드는 시작 전 모습이라 이 화면까지 온다
 * 저장한 일지가 없으면 수업을 시작할 수 없어서, 안내 아래에 회원 일지 작성(/trainer/users/{id}/routines/new)으로 가는 [루틴 작성하기]를 둔다 (Figma 에 없음, 사용자 지시 12-11)
 *   모양은 홈 오늘의 일정 안내 링크(일정 바로가기)와 같다. 일지를 저장하면 회원 일지 작성이 이전 화면(이 화면)으로 돌아오고, 목록을 다시 받아 그 일지로 시작한다
 */
const startLabel = '수업 시작';

// centerUserId: 주소의 회원(CenterUser) id
export default function LessonRoutineSelect({centerUserId}) {
    const router = useRouter();
    const lessonId = useSearchParams().get('lesson');
    const queryClient = useQueryClient();

    const [missedLesson, setMissedLesson] = useState(null);
    const [isMissedOpen, setIsMissedOpen] = useState(false);
    const {data: home} = useTrainerHomeQuery();
    const {openDialog, dialogProps} = useTrainerDialog();
    // 예약 시간이 지났거나 취소된 수업이면 시작하지 않고 그 수업을 돌려준다 (시작했으면 null)
    const startMutation = useMutation({
        mutationFn: async (routineId) => {
            const lesson = await trainerLessonsApi.show(lessonId).then(response => response.data.data);
            if (lesson.is_start_missed === 1 || lesson.status === LessonStatus.CANCELED) return lesson;
            await trainerLessonsApi.start(lessonId, {routine_id: routineId});
            return null;
        },
        // 시작했으면 수업 진행 중으로 간다. 예약 시간이 지난 수업이면 모달을 띄운다
        // 두 경우 모두 수업 상태가 바뀌었거나(시작) 회원 상세 오늘의 PT 와 홈 다음 수업에서 빠지는 수업이라(예약 시간이 지남), 받아 둔 목록이 그 수업을 [수업 시작]으로 남기지 않게 다시 받는다
        onSuccess: (blockedLesson) => {
            if (blockedLesson === null) {
                router.replace(`/trainer/lessons/${lessonId}`);
            } else if (blockedLesson.status === LessonStatus.CANCELED) {
                // Figma 11 수업 시작 / 취소된 일정(1836:36967)
                openDialog({title: '취소된 수업이에요', description: '일정이 변경되어 수업을 시작할 수 없어요.\n전체 일정에서 다시 확인해 주세요.', confirmLabel: '전체 일정 보기', onConfirm: () => router.push('/trainer/schedule')});
            } else {
                setMissedLesson(blockedLesson);
                setIsMissedOpen(true);
            }
            return Promise.all([
                queryClient.invalidateQueries({queryKey: ['trainer', 'lessons']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'users']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'home']}),
            ]);
        },
    });

    // 시작한 뒤 화면이 바뀌기 전까지 다시 누르지 않게 성공한 뒤에도 막아 둔다. 시작할 수업이 주소에 없으면 누를 수 없다
    const isStartDisabled = lessonId === null || startMutation.isPending || startMutation.isSuccess;

    // 진행 중인 다른 수업이 있으면 시작을 부르지 않고 그 수업으로 보낸다 (Figma 11 1836:36976). 다른 센터의 진행 중 수업은 서버 문구가 알림으로 뜬다
    const start = (routineId) => {
        const current = home?.next_lesson;
        if (current?.status === LessonStatus.IN_PROGRESS && String(current.id) !== lessonId) {
            return openDialog({
                title: '진행 중인 수업이 있어요',
                description: `${current.center_user.name} 회원의 수업으로 돌아가\n수업을 종료한 뒤 새로 시작해 주세요.`,
                confirmLabel: '수업으로 돌아가기',
                cancelLabel: '닫기',
                onConfirm: () => router.push(`/trainer/lessons/${current.id}`),
            });
        }
        startMutation.mutate(routineId);
    };

    return (
        <>
            <TrainerRoutineList
                centerUserId={centerUserId}
                onlySaved
                startLabel={startLabel}
                emptyNotice="저장한 루틴이 없어요"
                emptyLink={{href: `/trainer/users/${centerUserId}/routines/new`, label: '루틴 작성하기'}}
                renderAction={routine => (
                    <button type="button" onClick={() => start(routine.id)} disabled={isStartDisabled} className={`cursor-pointer disabled:cursor-default ${routineStartButtonClassName}`}>
                        {startLabel}
                    </button>
                )}
            />
            {missedLesson !== null && <LessonStartMissedModal isOpen={isMissedOpen} onClose={() => setIsMissedOpen(false)} lesson={missedLesson} userName={missedLesson.center_user.name}/>}
            <TrainerDialog {...dialogProps}/>
        </>
    );
}
