'use client';

import {showToast} from "@/lib/util/toast";
import {showConfirm} from "@/lib/util/dialog";
import Link from "next/link";
import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import CenterModal from "@/components/app/CenterModal";
import ThemeImg from "@/components/ThemeImg";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import {employmentTypeLabels} from "@/components/owner/SettlementBoard";
import TrainerInitialCircle from "@/components/owner/TrainerInitialCircle";
import ownerSettlementsApi from "@/lib/api/owner/ownerSettlementsApi";
import {formatDate} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    brandTextClassName,
    captionClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardButtonClassName,
    settingsCardClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
    surfaceClassName,
} from "@/components/owner/ownerClassNames";

// 설정 > 정산 설정. 지점마다 대표가 정한다. Figma 21 / 트레이너별 정산 조건(트레이너 목록 + 고른 트레이너의 비율)의 틀이다
// 시안에 있어도 서버에 없는 것은 그리지 않았다: 기본급, 판매수당, 적용 시작일, 수업별 예외 비율(27 의 상품별 수업료), 공제 항목, 회당 금액 예시
// 정산 규칙과 지점 정보 카드는 시안에 없어 아래에 그대로 둔다

const queryKey = ['owner', 'settlement-setting'];
const labelClassName = `block font-bold ${bodySmallClassName} ${secondaryTextClassName}`;
const fieldClassName = `w-full rounded-[10px] border px-[12px] font-semibold ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;
const employmentOptions = [{value: '', label: '미설정'}, ...Object.entries(employmentTypeLabels).map(([value, label]) => ({value, label}))];

// 저장하면 설정과 정산 화면(지급률, 마감 예정일)을 다시 받는다
const useSettingMutation = mutationFn => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn,
        onSuccess: () => {
            showToast('변경 사항을 저장했습니다.');
            return Promise.all([
                queryClient.invalidateQueries({queryKey}),
                queryClient.invalidateQueries({queryKey: ['owner', 'settlements']}),
            ]);
        },
    });
};

export default function SettingsSettlementForm({className = ''}) {
    const [selectedId, setSelectedId] = useState(null);
    const {data, isLoading} = useQuery({
        queryKey,
        queryFn: () => ownerSettlementsApi.setting().then(response => response.data.data),
    });
    // 목록의 이번 달 수업 수. 월 정산 화면과 같은 값이다 (실패해도 설정은 쓸 수 있다)
    const month = formatDate(new Date()).slice(0, 7);
    const {data: settlement} = useQuery({
        queryKey: ['owner', 'settlements', month],
        queryFn: () => ownerSettlementsApi.index({month}, {skipAlert: true}).then(response => response.data.data),
    });

    if (isLoading) return <Skeleton className={`h-[420px] w-full rounded-[30px] ${className}`}/>;
    if (data === undefined) return null;

    const selected = data.trainers.find(trainer => trainer.trainer_id === selectedId) ?? data.trainers[0];
    const lessonCounts = new Map(settlement?.trainers.map(trainer => [trainer.trainer_id, trainer.ready_count + trainer.confirmed_count + trainer.held_count]));
    const getSubLabel = trainer => [
        settlement !== undefined && `${Number(month.slice(5))}월 수업 ${lessonCounts.get(trainer.trainer_id) ?? 0}회`,
        trainer.status === 'RESIGNED' && '퇴사',
    ].filter(Boolean).join(' · ');

    return (
        <div className={className}>
            <div className="flex flex-wrap items-center justify-between gap-[12px]">
                <div className="min-w-0">
                    <h2 className={`font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>정산 조건 설정</h2>
                    <p className={`mt-[4px] ${settingsCardDescriptionClassName}`}>센터 공통 PT와 트레이너의 개별 수업 모두에 적용합니다.</p>
                </div>
                <Link href="/owner/settlements" className={settingsCardButtonClassName}>정산표로 돌아가기</Link>
            </div>

            <div className="mt-[16px] grid grid-cols-[minmax(240px,300px)_minmax(0,1fr)] items-start gap-[16px]">
                <section aria-label="트레이너" className={`p-[18px] ${settingsCardClassName}`}>
                    <div className="flex items-center justify-between gap-[8px]">
                        <h3 className={settingsCardTitleClassName}>트레이너</h3>
                        {settlement !== undefined && <span className={`flex-none ${captionClassName} ${secondaryTextClassName}`}>이번 달 수업 {[...lessonCounts.values()].filter(Boolean).length}명</span>}
                    </div>
                    <ul className="mt-[12px] flex flex-col gap-[8px]">
                        {data.trainers.map(trainer => {
                            const isSelected = trainer === selected;

                            return (
                                <li key={trainer.trainer_id}>
                                    <button type="button" aria-pressed={isSelected} onClick={() => setSelectedId(trainer.trainer_id)} className={`flex w-full cursor-pointer items-center gap-[10px] rounded-[14px] border px-[12px] py-[10px] text-left ${bodySmallClassName} ${isSelected ? 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary-alpha-8)] dark:border-[var(--prot-dark-brand-primary)]' : 'border-transparent'}`}>
                                        <TrainerInitialCircle name={trainer.name} weightClassName="font-extrabold" isSelected={isSelected}/>
                                        <span className="min-w-0 flex-1">
                                            <span className={`block truncate font-bold ${primaryTextClassName}`}>{trainer.name}</span>
                                            <span className={`block truncate ${captionClassName} ${secondaryTextClassName}`}>{getSubLabel(trainer)}</span>
                                        </span>
                                        <span className={`flex-none font-extrabold ${isSelected || trainer.pay_rate === null ? brandTextClassName : primaryTextClassName}`}>{trainer.pay_rate === null ? '미설정' : `${trainer.pay_rate}%`}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                    {data.trainers.length === 0 && <p className={`mt-[12px] ${settingsCardDescriptionClassName}`}>등록한 트레이너가 없어요.</p>}
                    <p className={`mt-[16px] border-t pt-[14px] break-keep ${borderColorClassName} ${captionClassName} ${secondaryTextClassName}`}>현재 적용 중인 기본 비율이에요. 수업료는 실제 수업한 트레이너를 기준으로 계산해요.</p>
                </section>

                {/* 고른 트레이너만 보인다. 저장하지 않은 입력이 다른 트레이너를 보고 와도 남게 모두 그려 둔다 */}
                {data.trainers.map(trainer => (
                    <div key={trainer.trainer_id} hidden={trainer.trainer_id !== selected?.trainer_id}>
                        <TrainerPanel trainer={trainer}/>
                    </div>
                ))}
            </div>

            <RuleCard setting={data} className="mt-[16px] max-w-[640px]"/>
        </div>
    );
}

function RuleCard({setting, className = ''}) {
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
        <section aria-labelledby={`${fieldId}-title`} className={`p-[24px] ${settingsCardClassName} ${className}`}>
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

function TrainerPanel({trainer}) {
    const fieldId = useId();
    const savedType = trainer.employment_type ?? '';
    const savedRate = trainer.pay_rate === null ? '' : String(trainer.pay_rate);
    // 고친 칸만 들고 나머지는 서버 값을 보인다 (다른 곳에서 바꾼 조건을 옛 값으로 덮어쓰지 않게)
    const [edits, setEdits] = useState({});
    const employmentType = edits.employmentType ?? savedType;
    const payRate = edits.payRate ?? savedRate;
    const setEmploymentType = value => setEdits(current => ({...current, employmentType: value === savedType ? undefined : value}));
    const setPayRate = value => setEdits(current => ({...current, payRate: value === savedRate ? undefined : value}));
    const saveMutation = useSettingMutation(() => ownerSettlementsApi.updateTrainer(trainer.trainer_id, {
        employment_type: employmentType || null,
        pay_rate: payRate === '' ? null : Number(payRate),
    }));
    const isChanged = employmentType !== savedType || payRate !== savedRate;
    const isRateValid = payRate === '' || (Number.isInteger(Number(payRate)) && Number(payRate) >= 0 && Number(payRate) <= 100);
    const cancel = () => setEdits({});
    // Figma 기본 비율 입력: 비율 칸을 누르면 작은 창에서 입력한다 (null 이면 닫힘)
    const [rateDraft, setRateDraft] = useState(null);
    const isDraftValid = rateDraft === null || rateDraft === '' || (Number.isInteger(Number(rateDraft)) && Number(rateDraft) >= 0 && Number(rateDraft) <= 100);
    // Figma 18 정산 조건 / 저장 확인
    const confirmSave = async () => {
        const isConfirmed = await showConfirm({
            title: '변경한 조건을 저장할까요?',
            description: '새 조건은 아직 마감하지 않은 수업에 적용합니다. 이미 마감한 정산액은 바뀌지 않습니다.',
            confirmLabel: '조건 저장',
            cancelLabel: '다시 확인',
        });
        if (isConfirmed) saveMutation.mutate(undefined, {onSuccess: cancel});
    };

    return (
        <>
        <section aria-labelledby={`${fieldId}-title`} inert={saveMutation.isPending} className={`p-[24px] ${settingsCardClassName}`}>
            <div className="flex flex-wrap items-center gap-[10px]">
                <h3 id={`${fieldId}-title`} className={settingsCardTitleClassName}>{trainer.name} 트레이너</h3>
                <span className={`flex h-[24px] items-center rounded-[8px] bg-[rgba(15,23,42,0.06)] px-[10px] font-semibold dark:bg-[rgba(255,255,255,0.08)] ${captionClassName} ${trainer.pay_rate === null ? brandTextClassName : secondaryTextClassName}`}>
                    {trainer.pay_rate === null ? '지급률 미설정 (100%로 계산)' : `현재 ${trainer.pay_rate}%`}
                </span>
                {/* 상품별 수업료, 공제 항목, 기본급, 판매수당, 적용 시작일, 예외 조건은 서버에 없어 자리만 둔다 */}
                <div className="ml-auto flex gap-[8px]">
                    <button type="button" disabled className={settingsCardButtonClassName}>상품별 수업료</button>
                    <button type="button" disabled className={settingsCardButtonClassName}>공제 항목</button>
                </div>
            </div>

            <div className="mt-[20px] grid grid-cols-3 gap-[12px]">
                {['기본급', '판매수당', '적용 시작일'].map(label => (
                    <label key={label} className={labelClassName}>
                        {label}
                        <input type="text" disabled value="-" readOnly className={`mt-[8px] h-[40px] opacity-60 ${fieldClassName}`}/>
                    </label>
                ))}
            </div>

            <span className={`mt-[20px] ${labelClassName}`}>고용 형태</span>
            <div className={`relative mt-[8px] w-[180px] ${selectGroupClassName}`}>
                <OwnerSelect id={`${fieldId}-employment`} label={`${trainer.name} 고용 형태`} isLabelHidden value={employmentType} options={employmentOptions} onChange={setEmploymentType} className={`flex h-[40px] items-center pr-[34px] text-left ${fieldClassName}`}>
                    <span className="min-w-0 truncate">{employmentTypeLabels[employmentType] ?? '미설정'}</span>
                </OwnerSelect>
                <ThemeImg className={`pointer-events-none absolute top-1/2 right-[10px] size-[18px] -translate-y-1/2 ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
            </div>

            <div className="mt-[20px] flex items-center justify-between gap-[12px]">
                <div className="min-w-0">
                    <label htmlFor={`${fieldId}-rate`} className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>기본 수업료 비율</label>
                    <p className={settingsCardDescriptionClassName}>0~100% 사이로 입력해 주세요.</p>
                </div>
                <div className="flex flex-none items-center gap-[6px]">
                    <button id={`${fieldId}-rate`} type="button" aria-haspopup="dialog" onClick={() => setRateDraft(payRate)} className={`h-[40px] !w-[100px] cursor-pointer text-right ${fieldClassName}`}>{payRate === '' ? '미설정' : payRate}</button>
                    <span className={`${bodySmallClassName} ${secondaryTextClassName}`}>%</span>
                </div>
            </div>
            {/* 비워 두면 서버는 100% 로 계산한다. 손잡이를 0 에 두되 흐리게 그려 0% 와 구분한다 */}
            <input type="range" aria-label={`${trainer.name} 기본 수업료 비율 조절`} min={0} max={100} value={payRate === '' ? 0 : Math.min(100, Math.max(0, Number(payRate)))} onChange={event => setPayRate(event.target.value)} className={`mt-[16px] w-full cursor-pointer accent-[var(--prot-color-brand-primary)] ${payRate === '' ? 'opacity-40' : ''}`}/>
            <div aria-hidden="true" className={`flex justify-between ${captionClassName} ${secondaryTextClassName}`}>
                {[0, 25, 50, 75, 100].map(tick => <span key={tick} className={String(tick) === payRate ? `font-bold ${brandTextClassName}` : ''}>{tick}%</span>)}
            </div>
            <p className={`mt-[20px] rounded-[14px] bg-[rgba(15,23,42,0.03)] px-[18px] py-[14px] break-keep dark:bg-[rgba(255,255,255,0.04)] ${bodySmallClassName} ${isRateValid ? secondaryTextClassName : brandTextClassName}`}>
                {isRateValid ? '수업료 = 이용권 회당 단가 × 지급률. 지급률을 정해야 그 트레이너의 정산을 마감할 수 있어요.' : '기본 비율을 0% 이상 100% 이하 정수로 입력해 주세요.'}
            </p>

            <div className={`mt-[20px] flex items-center justify-between gap-[12px] border-t pt-[20px] ${borderColorClassName}`}>
                <div className="min-w-0">
                    <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>상품별 예외 조건</p>
                    <p className={settingsCardDescriptionClassName}>상품별로 지급률 또는 회당 고정액 하나만 적용합니다.</p>
                </div>
                <button type="button" disabled className={settingsCardButtonClassName}>예외 추가</button>
            </div>
            <div className="mt-[20px] flex justify-end gap-[8px]">
                <button type="button" onClick={cancel} disabled={!isChanged || saveMutation.isPending} className={settingsCardButtonClassName}>취소</button>
                <button type="button" onClick={confirmSave} disabled={!isChanged || !isRateValid || saveMutation.isPending} className={modalSaveButtonClassName}>조건 저장</button>
            </div>
        </section>
        {/* 카드의 그림자 필터 안에 두면 창이 카드에 갇혀 밖에 둔다 */}
            <CenterModal isOpen={rateDraft !== null} onClose={() => setRateDraft(null)} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={`${fieldId}-rate-title`} panelClassName={modalPanelClassName}>
                <form noValidate onSubmit={event => {
                    event.preventDefault();
                    setPayRate(rateDraft);
                    setRateDraft(null);
                }}>
                    <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                        <h2 id={`${fieldId}-rate-title`} className={`truncate ${dialogTitleClassName}`}>기본 수업료 비율</h2>
                        <p className={modalDescriptionClassName}>0%부터 100%까지 입력할 수 있어요.</p>
                    </div>
                    <div className="pr-[23.81px] pl-[24.02px]">
                        <label htmlFor={`${fieldId}-rate-draft`} className={`mt-[19.006px] ${modalFieldLabelClassName}`}>비율 (%)</label>
                        <input id={`${fieldId}-rate-draft`} type="number" min={0} max={100} value={rateDraft ?? ''} onChange={event => setRateDraft(event.target.value)} aria-invalid={!isDraftValid} className={`${modalInputClassName} px-[14px]`}/>
                    </div>
                    <div className={modalFooterClassName}>
                        <button type="button" onClick={() => setRateDraft(null)} className={modalCancelButtonClassName}>취소</button>
                        <button type="submit" disabled={!isDraftValid} className={modalSaveButtonClassName}>입력 완료</button>
                    </div>
                </form>
            </CenterModal>
        </>
    );
}
