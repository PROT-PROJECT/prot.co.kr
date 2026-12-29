'use client';

import {useState} from "react";
import Link from "next/link";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import FlowScreen, {FlowRow, FlowSection, flowAccentClassName, flowPrimaryClassName, flowSecondaryClassName} from "@/components/app/FlowScreen";
import PolicyOverlay from "@/components/app/PolicyOverlay";
import lessonsApi from "@/lib/api/lessonsApi";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {formatMonthDay, formatMonthDayWeekday, formatTime} from "@/lib/util/utils";

// 자동 완료된 수업에 이의를 남긴다. 회원 약관 제7조의4, S15 에 기한이 없어 화면에서도 기한을 두지 않는다
// 눌러 여는 화면은 Figma '수업 확인 / 일지 전달 후 자동 완료' (2186:48711). 시안의 일지 전달 시각, 완료 시각, 잔여 회차 변화는 이 API 에 없어 두지 않는다
// 자동 완료까지의 시간은 지점 설정이라 시간을 적지 않는다
const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const formatWhen = (dateTime) => `${formatMonthDay(dateTime)} ${formatTime(dateTime)}`;

export default function AutoConfirmedLessons() {
    const queryClient = useQueryClient();
    const [selectedId, setSelectedId] = useState(null);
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

    const selected = lessons.find(lesson => lesson.id === selectedId);
    const close = () => setSelectedId(null);

    return (
        <section className="mt-[20px] px-[20px]">
            <h2 className={`font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>자동 완료된 수업</h2>
            <ul className="mt-[9px] rounded-[24px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[18px] py-[6px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                {lessons.map(lesson => (
                    <li key={lesson.id} className="border-b border-[var(--prot-color-supporting-0f172a-alpha-7)] last:border-b-0 dark:border-[var(--prot-dark-border-default)]">
                        <button type="button" aria-haspopup="dialog" onClick={() => setSelectedId(lesson.id)} className={`flex w-full cursor-pointer items-center justify-between gap-[12px] py-[14px] text-left text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName}`}>
                            <span className="min-w-0 truncate">{`${formatMonthDayWeekday(lesson.scheduled_started_at)} · ${lesson.trainer.name} 트레이너`}</span>
                            <span aria-hidden className="flex-none font-bold">›</span>
                        </button>
                    </li>
                ))}
            </ul>

            {selected && (
                <PolicyOverlay label="수업 확인" onClose={close}>
                    <FlowScreen
                        title="수업 확인"
                        onBack={close}
                        badge="자동 완료"
                        heading={selected.pt_ticket_id ? 'PT 1회가 자동으로 차감됐어요' : '수업이 자동으로 완료됐어요'}
                        description={`${formatWhen(selected.scheduled_started_at)} · ${selected.trainer.name} 트레이너`}
                        footer={<>
                            <Link href="/mypage/inquiry" className={flowSecondaryClassName}>센터에 문의</Link>
                            <Link href={`/pt/journal/${selected.id}`} className={flowPrimaryClassName}>수업일지 보기</Link>
                        </>}
                    >
                        <FlowSection title="수업 진행 내역">
                            <FlowRow label="수업 일시" value={formatWhen(selected.scheduled_started_at)}/>
                            {selected.round && <FlowRow label="회차" value={`${selected.round}회차`}/>}
                            {selected.member_confirm_due_at && <FlowRow label="응답 기한" value={formatWhen(selected.member_confirm_due_at)}/>}
                            <FlowRow label="처리 상태" value="자동 완료" isAccent/>
                        </FlowSection>
                        <FlowSection title="기록과 다른 점이 있나요?">
                            <p className="break-keep">수업일지가 도착한 뒤 기한 안에 응답이 없어 자동으로 완료됐어요. 수업을 받지 않았다면 알려 주세요.</p>
                            <button type="button" disabled={disputeMutation.isPending} onClick={() => dispute(selected.id)} className={`mt-[6px] disabled:cursor-default ${flowAccentClassName}`}>수업을 받지 않았어요</button>
                        </FlowSection>
                    </FlowScreen>
                </PolicyOverlay>
            )}
        </section>
    );
}
