'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import FlowScreen, {FlowRow, FlowSection, flowPrimaryClassName, flowSecondaryClassName, flowSubClassName} from "@/components/app/FlowScreen";
import PolicyOverlay from "@/components/app/PolicyOverlay";
import useLessonConfirmationsQuery from "@/hooks/useLessonConfirmationsQuery";
import cancelRuleChangesApi from "@/lib/api/cancelRuleChangesApi";
import {PROT_PHONE} from "@/lib/util/constants";
import {addHyphen, formatCancelPolicy} from "@/lib/util/utils";

// 홈에서 띄우는 취소 규정 변경 동의 (법적문서 S12). Figma 'PT 이용권 / 취소 규정 변경 제안' (2186:47121)
// 시안의 기존 동의일과 변경 전후 전문 보기는 서버에 없어 두지 않는다
// 닫거나 답하지 않으면 기존 규정이 유지된다. 수업 확인 팝업이 있으면 그 뒤에 띄운다

const restoreText = (rule) => `노쇼 회차 ${rule.is_restorable ? '복구 가능' : '복구 불가'}`;

function Rule({label, name, rule, isNew = false}) {
    return (
        <div className="rounded-[12px] bg-[var(--prot-color-supporting-fcfcfc)] px-[10px] py-[8px] dark:bg-[var(--prot-dark-background-main)]">
            <p className={`text-[length:var(--prot-caption-fontsize)] ${isNew ? 'font-bold text-[#E25241]' : flowSubClassName}`}>{label}</p>
            <p className="mt-[2px] break-keep font-bold">{name}</p>
            <p className="break-keep font-bold">{formatCancelPolicy(rule.cancel_policy, rule.cancel_hours)} 취소</p>
            <p className="break-keep">{restoreText(rule)}</p>
        </div>
    );
}

export default function CancelRuleChangePrompt() {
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

    if (isClosed || item === undefined || lessons?.length !== 0) return null;

    const {current, change} = item;
    const isDeadlineChanged = current.cancel_policy !== change.cancel_policy || current.cancel_hours !== change.cancel_hours;
    const close = () => setIsClosed(true);

    return (
        <PolicyOverlay label="예약 취소 규정" onClose={close}>
            <FlowScreen
                title="예약 취소 규정"
                onBack={close}
                badge="변경 제안"
                heading={isDeadlineChanged ? '취소 마감 기준이 달라져요' : '취소 규정이 달라져요'}
                description="기존 규정을 유지하거나 새 규정에 동의할 수 있어요."
                footer={<>
                    <button type="button" onClick={() => mutate(false)} disabled={isPending} className={flowSecondaryClassName}>기존 규정 유지</button>
                    <button type="button" onClick={() => mutate(true)} disabled={isPending} className={flowPrimaryClassName}>새 규정에 동의</button>
                </>}
            >
                <FlowSection title={item.name}>
                    <div className="mb-[8px] grid grid-cols-2 gap-[8px]">
                        <Rule label="변경 전" name="기존 규정" rule={current}/>
                        <Rule label="변경 후" name="새 규정" rule={change} isNew/>
                    </div>
                    <FlowRow label="헬스장" value={item.center_name}/>
                    <FlowRow label="변경 사유" value={change.reason}/>
                    <FlowRow label="시행 예정일" value={change.effective_on.replaceAll('-', '.')}/>
                </FlowSection>
                <FlowSection title="기존 규정을 유지하면">
                    <p className="break-keep">지금 이용권에는 구매 당시 동의한 기준이 그대로 적용돼요. 선택하지 않아도 기존 규정이 유지돼요. 이미 확정한 예약은 예약할 때 안내된 조건이 적용돼요.</p>
                    <p className={`mt-[6px] wrap-anywhere ${flowSubClassName}`}>문의: {[item.center_name, item.center_contact && addHyphen(item.center_contact)].filter(Boolean).join(' ')} · 프로티 고객센터 {PROT_PHONE}</p>
                </FlowSection>
            </FlowScreen>
        </PolicyOverlay>
    );
}
