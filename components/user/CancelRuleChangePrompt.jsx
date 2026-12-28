'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import {dialogPanelClassName, dialogTitleClassName, modalButtonClassName, modalPrimaryButtonClassName, stateModalButtonRowClassName} from "@/components/app/DoneModalParts";
import useLessonConfirmationsQuery from "@/hooks/useLessonConfirmationsQuery";
import cancelRuleChangesApi from "@/lib/api/cancelRuleChangesApi";
import {formatCancelPolicy} from "@/lib/util/utils";

// 홈에서 띄우는 취소 규정 변경 동의 (법적문서 S12). 피그마 시안이 없어 수업 확인 팝업 모양을 따른다. 시안이 나오면 바꾼다
// 닫거나 답하지 않으면 기존 규정이 유지된다. 수업 확인 팝업이 있으면 그 뒤에 띄운다

const textClassName = 'font-normal break-keep text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const secondaryButtonClassName = `${modalButtonClassName} border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;
const primaryButtonClassName = `${modalButtonClassName} ${modalPrimaryButtonClassName} disabled:cursor-default`;

const describe = (rule) => `${formatCancelPolicy(rule.cancel_policy, rule.cancel_hours)} 취소 · 노쇼 회차 ${rule.is_restorable ? '복구 가능' : '복구 불가'}`;

export default function CancelRuleChangePrompt() {
    const titleId = useId();
    const queryClient = useQueryClient();
    const [isClosed, setIsClosed] = useState(false);
    const {data: lessons} = useLessonConfirmationsQuery();
    const {data: changes} = useQuery({
        queryKey: ['cancel-rule-changes'],
        queryFn: () => cancelRuleChangesApi.index().then(response => response.data.data),
    });
    const item = changes?.[0];

    const {mutate, isPending} = useMutation({
        mutationFn: isAgreed => cancelRuleChangesApi.answer(item.pt_ticket_id, isAgreed),
        onSettled: () => queryClient.invalidateQueries({queryKey: ['cancel-rule-changes']}),
    });

    const isOpen = !isClosed && item !== undefined && lessons?.length === 0;

    return (
        <CenterModal isOpen={isOpen} onClose={() => setIsClosed(true)} dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={dialogPanelClassName}>
            {item !== undefined && (
                <>
                    <div className="flex flex-col gap-[8px]">
                        <h2 id={titleId} className={dialogTitleClassName}>취소 규정 변경 안내</h2>
                        <p className={`wrap-anywhere ${textClassName}`}>{item.center_name}에서 {item.name} 이용권의 취소 규정 변경을 요청했어요.</p>
                        <p className={`wrap-anywhere ${textClassName}`}>변경 사유: {item.change.reason}</p>
                        <p className={textClassName}>현재: {describe(item.current)}<br/>변경: {describe(item.change)}<br/>적용 시작: {item.change.effective_on.replaceAll('-', '.')}</p>
                        <p className={textClassName}>동의하지 않거나 선택하지 않으면 기존 규정이 유지돼요. 이미 확정한 예약은 예약할 때 안내된 조건이 적용돼요.</p>
                    </div>
                    <div className={stateModalButtonRowClassName}>
                        <button type="button" onClick={() => mutate(false)} disabled={isPending} className={secondaryButtonClassName}>기존 규정 유지</button>
                        <button type="button" onClick={() => mutate(true)} disabled={isPending} className={primaryButtonClassName}>변경에 동의</button>
                    </div>
                </>
            )}
        </CenterModal>
    );
}
