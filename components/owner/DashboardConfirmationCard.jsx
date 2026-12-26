'use client';

import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {bodySmallClassName, cardClassName, primaryTextClassName, secondaryTextClassName, settingsCardButtonClassName} from "@/components/owner/ownerClassNames";
import ownerLessonConfirmationsApi from "@/lib/api/owner/ownerLessonConfirmationsApi";
import {showConfirm} from "@/lib/util/dialog";
import {formatDateTime} from "@/lib/util/utils";

// 대시보드의 수업 확인 보류. 회원이 받지 않았다고 답한 수업이 있을 때만 그린다
export default function DashboardConfirmationCard() {
    const queryClient = useQueryClient();
    const {data: lessons} = useQuery({
        queryKey: ['owner', 'lesson-confirmations'],
        queryFn: () => ownerLessonConfirmationsApi.index().then(response => response.data.data),
    });
    const resolveMutation = useMutation({
        mutationFn: ({lessonId, isDeducted}) => ownerLessonConfirmationsApi.update(lessonId, {is_deducted: isDeducted}),
        onSettled: () => queryClient.invalidateQueries({queryKey: ['owner', 'lesson-confirmations']}),
    });

    // 되돌릴 화면이 없어 한 번 묻는다
    const confirmResolve = async (lesson, isDeducted) => {
        const isConfirmed = await showConfirm({
            title: isDeducted ? 'PT 1회를 차감할까요?' : '차감하지 않을까요?',
            description: isDeducted ? `${lesson.center_user.name} 회원의 수업을 진행한 것으로 처리해요.` : `${lesson.center_user.name} 회원의 수업이 취소되고 회차가 돌아와요.`,
            confirmLabel: isDeducted ? '1회 차감' : '차감 안 함',
            isDestructive: !isDeducted,
        });

        if (isConfirmed) resolveMutation.mutate({lessonId: lesson.id, isDeducted});
    };

    if (lessons === undefined || lessons.length === 0) return null;

    return (
        <section className={`min-w-0 px-[19.67px] py-[16.67px] ${cardClassName}`}>
            <h2 className={`font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>수업 확인이 보류되었습니다.</h2>
            <p className={`mt-[3px] ${bodySmallClassName} ${secondaryTextClassName}`}>회원이 수업을 받지 않았다고 답했어요</p>
            <ul className="mt-[10px] flex flex-col gap-[10px]">
                {lessons.map(lesson => (
                    <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-[8px]">
                        <span className={`min-w-0 ${bodySmallClassName} ${primaryTextClassName}`}>{`${lesson.center_user.name} · ${lesson.trainer.name} 트레이너 · ${formatDateTime(lesson.scheduled_started_at, '.')}`}</span>
                        <span className="flex gap-[6px]">
                            <button type="button" disabled={resolveMutation.isPending} onClick={() => confirmResolve(lesson, false)} className={settingsCardButtonClassName}>차감 안 함</button>
                            <button type="button" disabled={resolveMutation.isPending} onClick={() => confirmResolve(lesson, true)} className={settingsCardButtonClassName}>1회 차감</button>
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
