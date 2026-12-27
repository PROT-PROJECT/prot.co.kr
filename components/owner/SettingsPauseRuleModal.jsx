'use client';

import {useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import SwitchTrack from "@/components/app/SwitchTrack";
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
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>휴회 조건</h2>
                <p className={`truncate ${modalDescriptionClassName}`}>{product.name}</p>
            </div>

            <div className="flex flex-col gap-[14px] px-[24px] py-[18px]">
                <button type="button" role="switch" aria-checked={isAllowed} onClick={() => setIsAllowed(!isAllowed)} className={`flex cursor-pointer items-center justify-between font-bold ${bodySmallClassName} ${primaryTextClassName}`}>
                    휴회 허용
                    <SwitchTrack isOn={isAllowed} size="small"/>
                </button>

                {isAllowed && fields.map(({key, label, unit}) => (
                    <div key={key}>
                        <label htmlFor={`${fieldId}-${key}`} className={modalFieldLabelClassName}>{label}</label>
                        <div className="flex items-center gap-[12px]">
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
                            <label className={`flex flex-none cursor-pointer items-center gap-[6px] ${bodySmallClassName} ${secondaryTextClassName}`}>
                                <input type="checkbox" checked={unlimited[key]} onChange={event => setUnlimited({...unlimited, [key]: event.target.checked})} className="size-[16px] accent-[var(--prot-color-brand-default,#E25241)]"/>
                                제한 없음
                            </label>
                        </div>
                    </div>
                ))}

                <p className={`${bodySmallClassName} ${secondaryTextClassName}`}>조건을 정한 뒤에 판 이용권은 살 때의 조건을 그대로 따라요.</p>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={onClose} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>취소</button>
                <button type="button" onClick={() => saveMutation.mutate()} disabled={!canSubmit} className={modalSaveButtonClassName}>휴회 조건 저장하기</button>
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
