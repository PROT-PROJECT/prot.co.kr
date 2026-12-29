'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import ThemeImg from "@/components/ThemeImg";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import {employmentTypeLabels} from "@/components/owner/SettlementBoard";
import ownerSettlementsApi from "@/lib/api/owner/ownerSettlementsApi";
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

// 설정 > 정산 설정. 지점마다 대표가 정한다. 시안이 없어 기존 설정 화면 부품으로 만든 예비 화면이다

const queryKey = ['owner', 'settlement-setting'];
const labelClassName = `block font-bold ${bodySmallClassName} ${secondaryTextClassName}`;
const fieldClassName = `w-full rounded-[10px] border px-[12px] font-semibold ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;
const employmentOptions = [{value: '', label: '미설정'}, ...Object.entries(employmentTypeLabels).map(([value, label]) => ({value, label}))];

// 저장하면 설정과 정산 화면(지급률, 마감 예정일)을 다시 받는다
const useSettingMutation = mutationFn => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn,
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({queryKey}),
            queryClient.invalidateQueries({queryKey: ['owner', 'settlements']}),
        ]),
    });
};

export default function SettingsSettlementForm({className = ''}) {
    const {data, isLoading} = useQuery({
        queryKey,
        queryFn: () => ownerSettlementsApi.setting().then(response => response.data.data),
    });

    if (isLoading) return <Skeleton className={`h-[420px] w-full rounded-[30px] ${className}`}/>;
    if (data === undefined) return null;

    return (
        <div className={`grid items-start gap-[20px] lg:grid-cols-2 ${className}`}>
            <RuleCard setting={data}/>
            <section aria-label="트레이너 고용 형태와 지급률" className={`p-[24px] ${settingsCardClassName}`}>
                <h2 className={settingsCardTitleClassName}>트레이너 고용 형태와 지급률</h2>
                <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>수업료 = 이용권 회당 단가 × 지급률. 지급률을 정해야 그 트레이너의 정산을 마감할 수 있어요.</p>
                {data.trainers.map(trainer => <TrainerRow key={trainer.trainer_id} trainer={trainer}/>)}
                {data.trainers.length === 0 && <p className={`mt-[16px] ${settingsCardDescriptionClassName}`}>등록한 트레이너가 없어요.</p>}
            </section>
        </div>
    );
}

function RuleCard({setting}) {
    const fieldId = useId();
    const [closingDay, setClosingDay] = useState(String(setting.closing_day));
    const [businessName, setBusinessName] = useState(setting.business_name ?? '');
    const [contractTerms, setContractTerms] = useState(setting.contract_terms ?? '');
    const saveMutation = useSettingMutation(() => ownerSettlementsApi.updateSetting({
        closing_day: Number(closingDay),
        business_name: businessName.trim() || null,
        contract_terms: contractTerms.trim() || null,
    }));
    const isDayValid = Number.isInteger(Number(closingDay)) && Number(closingDay) >= 1 && Number(closingDay) <= 28;

    return (
        <section aria-labelledby={`${fieldId}-title`} className={`p-[24px] ${settingsCardClassName}`}>
            <h2 id={`${fieldId}-title`} className={settingsCardTitleClassName}>정산 규칙과 지점 정보</h2>
            <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>PT 1회를 차감하면(수업, 기한 후 취소, 노쇼) 수업료를 전부 반영하고, 차감하지 않거나 복구하면 0원이에요. 매월 1일부터 말일까지 모아 합계에서 한 번 원 단위로 반올림해요.</p>

            <label htmlFor={`${fieldId}-day`} className={`mt-[20px] ${labelClassName}`}>마감 예정일 (다음 달 며칠)</label>
            <input id={`${fieldId}-day`} type="number" min={1} max={28} value={closingDay} onChange={event => setClosingDay(event.target.value)} className={`mt-[8px] h-[40px] ${fieldClassName}`}/>

            <label htmlFor={`${fieldId}-name`} className={`mt-[20px] ${labelClassName}`}>지점 사업자 정식명칭</label>
            <input id={`${fieldId}-name`} type="text" maxLength={100} value={businessName} onChange={event => setBusinessName(event.target.value)} className={`mt-[8px] h-[40px] ${fieldClassName}`}/>

            <label htmlFor={`${fieldId}-terms`} className={`mt-[20px] ${labelClassName}`}>지점 계약서</label>
            <textarea id={`${fieldId}-terms`} rows={8} maxLength={10000} placeholder="지점에서 쓰는 계약 조항을 붙여 넣어 주세요" value={contractTerms} onChange={event => setContractTerms(event.target.value)} className={`mt-[8px] py-[10px] ${fieldClassName}`}/>

            <div className="mt-[20px] flex justify-end">
                <button type="button" onClick={() => saveMutation.mutate()} disabled={!isDayValid || saveMutation.isPending} className={settingsCardButtonClassName}>저장</button>
            </div>
        </section>
    );
}

function TrainerRow({trainer}) {
    const [employmentType, setEmploymentType] = useState(trainer.employment_type ?? '');
    const [payRate, setPayRate] = useState(trainer.pay_rate === null ? '' : String(trainer.pay_rate));
    const saveMutation = useSettingMutation(() => ownerSettlementsApi.updateTrainer(trainer.trainer_id, {
        employment_type: employmentType || null,
        pay_rate: payRate === '' ? null : Number(payRate),
    }));
    const isChanged = employmentType !== (trainer.employment_type ?? '') || payRate !== (trainer.pay_rate === null ? '' : String(trainer.pay_rate));
    const isRateValid = payRate === '' || (Number.isInteger(Number(payRate)) && Number(payRate) >= 0 && Number(payRate) <= 100);

    return (
        <div className={`mt-[14px] flex flex-wrap items-center gap-[8px] border-t pt-[14px] ${borderColorClassName}`}>
            <span className={`min-w-[90px] flex-1 truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{trainer.name}{trainer.status === 'RESIGNED' && ' (퇴사)'}</span>
            <div className={`relative w-[130px] ${selectGroupClassName}`}>
                <OwnerSelect id={`employment-${trainer.trainer_id}`} label={`${trainer.name} 고용 형태`} isLabelHidden value={employmentType} options={employmentOptions} onChange={setEmploymentType} className={`flex h-[40px] items-center pr-[34px] text-left ${fieldClassName}`}>
                    <span className="min-w-0 truncate">{employmentTypeLabels[employmentType] ?? '미설정'}</span>
                </OwnerSelect>
                <ThemeImg className={`pointer-events-none absolute top-1/2 right-[10px] size-[18px] -translate-y-1/2 ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
            </div>
            <div className="flex items-center gap-[4px]">
                <input type="number" min={0} max={100} aria-label={`${trainer.name} 지급률`} placeholder="지급률" value={payRate} onChange={event => setPayRate(event.target.value)} className={`h-[40px] !w-[90px] ${fieldClassName}`}/>
                <span className={`${bodySmallClassName} ${secondaryTextClassName}`}>%</span>
            </div>
            <button type="button" onClick={() => saveMutation.mutate()} disabled={!isChanged || !isRateValid || saveMutation.isPending} className={settingsCardButtonClassName}>저장</button>
        </div>
    );
}
