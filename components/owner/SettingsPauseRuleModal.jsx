'use client';

import {useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import {
    bodySmallClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    modalUnitClassName,
    primaryTextClassName,
    secondaryTextClassName,
} from "@/components/owner/ownerClassNames";
import {extractNumber} from "@/lib/util/utils";

// 상품별 휴회 조건 (개발·디자인 수정 요청서 31쪽). 상품 수정 모달의 '휴회 조건 설정'으로 연다
const fields = [
    {key: 'count', label: '휴회 횟수', unit: '회'},
    {key: 'max_days', label: '1회 최대 일수', unit: '일'},
    {key: 'total_days', label: '누적 최대 일수', unit: '일'},
];

const getValues = rule => Object.fromEntries(fields.map(({key}) => [key, rule?.[key] == null ? '' : String(rule[key])]));
const getUnlimited = rule => Object.fromEntries(fields.map(({key}) => [key, rule?.is_allowed === 1 && rule[key] === null]));

const titleId = 'owner-pause-rule-title';

const choiceClassName = `h-[44px] cursor-pointer rounded-[14px] border font-semibold ${bodySmallClassName}`;
const selectedClassName = `${choiceClassName} border-transparent bg-[var(--prot-color-brand-primary)] text-white`;
const unselectedClassName = `${choiceClassName} border-[var(--prot-color-supporting-0f172a-alpha-13)] ${primaryTextClassName} dark:border-[var(--prot-dark-border-control)]`;

function PauseRuleForm({product, onClose, updatePauseRule, queryKey}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const rule = product.pause_rule;
    const [isAllowed, setIsAllowed] = useState(rule?.is_allowed === 1);
    const [values, setValues] = useState(() => getValues(rule));
    const [unlimited, setUnlimited] = useState(() => getUnlimited(rule));

    const saveMutation = useMutation({
        mutationFn: () => updatePauseRule(product.id, {
            is_allowed: isAllowed ? 1 : 0,
            ...Object.fromEntries(fields.map(({key}) => [key, unlimited[key] ? null : Number(values[key])])),
        }),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey});
            onClose();
        },
    });
    // 허용하면 칸마다 1 이상이거나 제한 없음이어야 한다
    const canSubmit = (!isAllowed || fields.every(({key}) => unlimited[key] || Number(values[key]) >= 1)) && !saveMutation.isPending;

    return (
        <>
            <div className={`h-[77.324px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>휴회 조건 설정</h2>
                <p className={`truncate ${modalDescriptionClassName}`}>{product.name}</p>
            </div>

            <div className="flex flex-col gap-[14px] px-[24px] py-[18px]">
                <div>
                    <p className={modalFieldLabelClassName}>휴회</p>
                    <div className="mt-[4px] grid grid-cols-2 gap-[8px]">
                        {[[true, '허용'], [false, '허용 안 함']].map(([value, label]) => (
                            <button key={label} type="button" aria-pressed={isAllowed === value} onClick={() => setIsAllowed(value)} className={isAllowed === value ? selectedClassName : unselectedClassName}>{label}</button>
                        ))}
                    </div>
                </div>

                {isAllowed && fields.map(({key, label, unit}) => (
                    <div key={key}>
                        <label htmlFor={`${fieldId}-${key}`} className={modalFieldLabelClassName}>{label}</label>
                        <div className="flex items-end gap-[8px]">
                            <div className="relative min-w-0 flex-1">
                                <input
                                    id={`${fieldId}-${key}`}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={3}
                                    autoComplete="off"
                                    disabled={unlimited[key]}
                                    value={unlimited[key] ? '' : values[key]}
                                    onChange={event => setValues({...values, [key]: extractNumber(event.target.value)})}
                                    className={`pr-[39.487px] pl-[11.863px] disabled:opacity-40 ${modalInputClassName}`}
                                />
                                <span className={`right-[10.487px] ${modalUnitClassName}`}>{unit}</span>
                            </div>
                            <button type="button" aria-pressed={unlimited[key]} onClick={() => setUnlimited({...unlimited, [key]: !unlimited[key]})} className={`w-[96px] flex-none ${unlimited[key] ? selectedClassName : unselectedClassName}`}>제한 없음</button>
                        </div>
                    </div>
                ))}

                <div className={`rounded-[14px] bg-[var(--prot-color-supporting-fafbfd)] px-[14px] py-[10px] dark:bg-[var(--prot-dark-background-secondary)] ${bodySmallClassName}`}>
                    <p className={`font-bold ${primaryTextClassName}`}>회원권과 PT는 함께 휴회합니다</p>
                    <p className={secondaryTextClassName}>두 이용권 중 남은 횟수와 일수가 더 적은 쪽을 적용합니다. 이미 판 이용권은 살 때의 조건을 따릅니다.</p>
                </div>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={onClose} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>취소</button>
                <button type="button" onClick={() => saveMutation.mutate()} disabled={!canSubmit} className={modalSaveButtonClassName}>휴회 조건 저장</button>
            </div>
        </>
    );
}

// product 가 null 이면 닫힌다. 닫는 전환 동안 내용이 남게 마지막 상품을 기억하고, 열 때마다 입력을 저장된 값으로 새로 채운다
export default function SettingsPauseRuleModal({product, ...props}) {
    const [shown, setShown] = useState({product: null, openCount: 0, isOpen: false});
    const isOpen = product !== null;
    if (isOpen !== shown.isOpen) setShown({product: product ?? shown.product, openCount: shown.openCount + (isOpen ? 1 : 0), isOpen});

    return (
        <CenterModal isOpen={isOpen} onClose={props.onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={modalPanelClassName}>
            {shown.product && <PauseRuleForm key={shown.openCount} product={shown.product} {...props}/>}
        </CenterModal>
    );
}
