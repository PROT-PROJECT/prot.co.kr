'use client';

import {useId, useState} from "react";
import Link from "next/link";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import {dialogPanelClassName, dialogTitleClassName, modalButtonClassName, modalPrimaryButtonClassName, stateModalButtonRowClassName} from "@/components/app/DoneModalParts";
import useLessonConfirmationsQuery from "@/hooks/useLessonConfirmationsQuery";
import lessonsApi from "@/lib/api/lessonsApi";
import {showConfirm} from "@/lib/util/dialog";
import {formatMonthDay, formatMonthDayWeekday} from "@/lib/util/utils";

// 홈에서 띄우는 수업 확인 (Figma 수업일지 / 수강 여부 확인). 닫으면 다음에 홈에 올 때 다시 묻는다

const descriptionClassName = 'font-normal break-keep text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const secondaryButtonClassName = `${modalButtonClassName} border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;
const primaryButtonClassName = `${modalButtonClassName} ${modalPrimaryButtonClassName} disabled:cursor-default`;

export default function LessonConfirmPrompt() {
    const titleId = useId();
    const queryClient = useQueryClient();
    const [isClosed, setIsClosed] = useState(false);
    // 방금 답한 결과. 있으면 완료 안내를 보여 준다
    const [answer, setAnswer] = useState(null);
    const {data: lessons} = useLessonConfirmationsQuery();
    const lesson = lessons?.[0];

    const confirmMutation = useMutation({
        mutationFn: ({id, isReceived}) => lessonsApi.confirm(id, {is_received: isReceived}),
        onSuccess: (_, {id, isReceived}) => setAnswer({id, type: isReceived ? 'received' : 'disputed'}),
        // 자동 완료처럼 먼저 처리돼 거절되면 목록을 다시 받는다
        onError: () => queryClient.invalidateQueries({queryKey: ['lesson-confirmations']}),
    });

    // Figma '미수강 / 확인 요청' (1876:55740). 되돌릴 수 없어 한 번 더 묻는다
    const dispute = async () => {
        // 창을 띄운 사이 목록이 바뀌어도 물었던 수업에 답한다
        const {id} = lesson;
        const isConfirmed = await showConfirm({
            title: '수업을 받지 않으셨나요?',
            description: `${formatMonthDay(lesson.scheduled_started_at)} ${lesson.trainer.name} 트레이너의 수업을\n센터에서 다시 확인하도록 요청합니다.`,
            cancelLabel: '돌아가기',
            confirmLabel: '확인 요청',
        });
        if (isConfirmed) confirmMutation.mutate({id, isReceived: false});
    };

    const closeDone = () => {
        // 다시 받기 전에 답한 수업이 잠깐 다시 뜨지 않게 캐시에서 먼저 뺀다
        queryClient.setQueryData(['lesson-confirmations'], list => list?.filter(item => item.id !== answer.id));
        setAnswer(null);
        queryClient.invalidateQueries({queryKey: ['lesson-confirmations']});
    };

    const isOpen = !isClosed && (answer !== null || lesson !== undefined);
    const close = () => (answer === null ? setIsClosed(true) : closeDone());

    return (
        <CenterModal isOpen={isOpen} onClose={close} dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={dialogPanelClassName}>
            {answer === null && lesson !== undefined && (
                <>
                    <div className="flex flex-col gap-[8px]">
                        <h2 id={titleId} className={dialogTitleClassName}>PT 수업을 받으셨나요?</h2>
                        <p className={descriptionClassName}>{`${formatMonthDayWeekday(lesson.scheduled_started_at)} · ${lesson.trainer.name} 트레이너`}</p>
                        <p className={descriptionClassName}>수업일지가 도착한 뒤 기한 안에 응답이 없으면 자동으로 완료되고 PT 1회가 차감돼요.</p>
                    </div>
                    <div className={stateModalButtonRowClassName}>
                        <button type="button" onClick={dispute} disabled={confirmMutation.isPending} className={secondaryButtonClassName}>받지 않았어요</button>
                        <button type="button" onClick={() => confirmMutation.mutate({id: lesson.id, isReceived: true})} disabled={confirmMutation.isPending} className={primaryButtonClassName}>수업을 받았어요</button>
                    </div>
                </>
            )}
            {answer !== null && (
                <>
                    <div className="flex flex-col gap-[8px]">
                        <h2 id={titleId} className={dialogTitleClassName}>{answer.type === 'received' ? '직접 수강을 확인했어요' : '센터 확인 중이에요'}</h2>
                        <p className={descriptionClassName}>{answer.type === 'received' ? 'PT 1회가 차감됐어요. 수업 내역이 다르면 센터에 문의해 주세요.' : '센터가 확인할 때까지 차감하지 않아요.'}</p>
                    </div>
                    <div className={stateModalButtonRowClassName}>
                        <Link href={answer.type === 'received' ? '/messages' : '/mypage/inquiry'} className={`flex items-center justify-center ${secondaryButtonClassName}`}>{answer.type === 'received' ? '메시지 보기' : '센터에 문의'}</Link>
                        <button type="button" onClick={closeDone} className={primaryButtonClassName}>확인</button>
                    </div>
                </>
            )}
        </CenterModal>
    );
}
