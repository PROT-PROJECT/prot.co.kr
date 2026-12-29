'use client';

import {useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {
    bodySmallClassName,
    borderColorClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardButtonClassName,
    settingsCardClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
    surfaceClassName,
} from "@/components/owner/ownerClassNames";

// 지점마다 다른 규정 (휴회 기준, 환불 규정). 피그마 시안이 없어 설정 카드 모양을 따른 예비 화면이다
// 서버가 값을 주지 않으면(배포 전) 그리지 않는다
export default function SettingsBranchRuleCard({className = ''}) {
    const {data: center} = useOwnerCenterQuery();

    if (center?.multi_pause_rule === undefined) return null;

    return <BranchRuleForm key={center.id} center={center} className={className}/>;
}

const pauseRuleOptions = [
    {value: 'BLOCK', label: '휴회를 받지 않아요 (지금 방식)'},
    {value: 'EXTEND', label: '지금 이용권을 늘리고 다음 이용권을 그만큼 뒤로 미뤄요'},
];

const refundPolicyMaxLength = 2000;

function BranchRuleForm({center, className}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    // 고친 칸만 값을 둔다 (null 은 손대지 않은 칸). 손대지 않은 칸은 다시 받은 값을 따라가서, 다른 탭에서 바꾼 값을 예전 값으로 덮지 않는다
    const [pauseDraft, setPauseDraft] = useState(null);
    const [policyDraft, setPolicyDraft] = useState(null);
    const multiPauseRule = pauseDraft ?? center.multi_pause_rule;
    const refundPolicy = policyDraft ?? center.refund_policy ?? '';
    // 바뀐 칸만 보낸다
    const changes = {
        ...(multiPauseRule !== center.multi_pause_rule && {multi_pause_rule: multiPauseRule}),
        ...(refundPolicy.trim() !== (center.refund_policy ?? '') && {refund_policy: refundPolicy.trim() || null}),
    };

    const saveMutation = useMutation({
        mutationFn: () => ownerCentersApi.updateBranchRules(changes),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ownerCenterQueryKey});
            setPauseDraft(null);
            setPolicyDraft(null);
        },
    });
    const isChanged = Object.keys(changes).length > 0;

    return (
        <section aria-labelledby={`${fieldId}-title`} className={`px-[20.86px] py-[23px] ${settingsCardClassName} ${className}`}>
            <h2 id={`${fieldId}-title`} className={settingsCardTitleClassName}>지점 규정</h2>
            <p className={settingsCardDescriptionClassName}>지점마다 다른 휴회 기준과 환불 규정을 정해요.</p>

            <fieldset disabled={saveMutation.isPending} className="mt-[16px]">
                <legend className={`font-bold ${bodySmallClassName} ${secondaryTextClassName}`}>같은 종류 이용권이 여러 장인 회원의 휴회</legend>
                {pauseRuleOptions.map(option => (
                    <label key={option.value} className={`mt-[8px] flex cursor-pointer items-center gap-[8px] ${bodySmallClassName} ${primaryTextClassName}`}>
                        <input type="radio" name={`${fieldId}-pause`} value={option.value} checked={multiPauseRule === option.value} onChange={() => setPauseDraft(option.value === center.multi_pause_rule ? null : option.value)}/>
                        {option.label}
                    </label>
                ))}
            </fieldset>

            <label htmlFor={`${fieldId}-refund`} className={`mt-[16px] block font-bold ${bodySmallClassName} ${secondaryTextClassName}`}>환불 규정 (환불 기록을 남길 때 보여요)</label>
            <textarea
                id={`${fieldId}-refund`}
                value={refundPolicy}
                maxLength={refundPolicyMaxLength}
                rows={4}
                disabled={saveMutation.isPending}
                onChange={event => setPolicyDraft(event.target.value === (center.refund_policy ?? '') ? null : event.target.value)}
                className={`mt-[6px] w-full rounded-[10px] border px-[12px] py-[8px] ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}
            />

            <button type="button" onClick={() => saveMutation.mutate()} disabled={!isChanged || saveMutation.isPending} className={`mt-[12px] ${settingsCardButtonClassName}`}>저장</button>
        </section>
    );
}
