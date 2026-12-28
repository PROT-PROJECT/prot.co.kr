'use client';

import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import lessonsApi from "@/lib/api/lessonsApi";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {formatMonthDayWeekday} from "@/lib/util/utils";

// 자동 완료된 수업에 이의를 남긴다. 회원 약관 제7조의4, S15 에 기한이 없어 화면에서도 기한을 두지 않는다. 시안이 없어 채팅 설정의 카드 모양을 쓴다
const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function AutoConfirmedLessons() {
    const queryClient = useQueryClient();
    // 서버가 auto 를 아직 모르면 확인 대기 수업이 오므로 자동 완료만 남긴다. 실패하면 아무것도 그리지 않는다
    const {data: lessons} = useQuery({
        queryKey: ['lesson-confirmations', 'auto'],
        queryFn: () => lessonsApi.confirmations({params: {auto: 1}, skipAlert: true, skipErrorPage: true})
            .then(response => response.data.data.filter(lesson => lesson.member_confirm_status === 'AUTO_CONFIRMED')),
    });
    const disputeMutation = useMutation({
        mutationFn: (lessonId) => lessonsApi.confirm(lessonId, {is_received: false}),
        onSuccess: () => {
            showAlert({title: '센터에 확인을 요청했어요'});
            return queryClient.invalidateQueries({queryKey: ['lesson-confirmations']});
        },
    });

    const dispute = async (lessonId) => {
        const confirmed = await showConfirm({title: '이 수업을 받지 않으셨나요?', description: '대표가 확인할 때까지 차감과 정산을 보류해요.', confirmLabel: '수업을 받지 않았어요'});
        if (confirmed) disputeMutation.mutate(lessonId);
    };

    if (!lessons?.length) return null;

    return (
        <section className="mt-[20px] px-[20px]">
            <h2 className={`font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>자동 완료된 수업</h2>
            <ul className="mt-[9px] rounded-[24px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[18px] py-[6px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                {lessons.map(lesson => (
                    <li key={lesson.id} className="flex items-center justify-between gap-[12px] border-b border-[var(--prot-color-supporting-0f172a-alpha-7)] py-[14px] last:border-b-0 dark:border-[var(--prot-dark-border-default)]">
                        <span className={`min-w-0 truncate text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName}`}>{`${formatMonthDayWeekday(lesson.scheduled_started_at)} · ${lesson.trainer.name} 트레이너`}</span>
                        <button type="button" disabled={disputeMutation.isPending} onClick={() => dispute(lesson.id)} className="relative flex-none cursor-pointer disabled:cursor-default touch-target font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]">수업을 받지 않았어요</button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
