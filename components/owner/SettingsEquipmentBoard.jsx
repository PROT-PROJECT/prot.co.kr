'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import SettingsExerciseBoard from "@/components/owner/SettingsExerciseBoard";
import ownerCenterExercisesApi from "@/lib/api/owner/ownerCenterExercisesApi";
import ownerExercisesApi from "@/lib/api/owner/ownerExercisesApi";
import {FormatBodyPart} from "@/enums/types";
import {showConfirm} from "@/lib/util/dialog";
import {showToast} from "@/lib/util/toast";
import {extractNumber, formatNumber, limitString} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    brandBadgeClassName,
    brandTextClassName,
    captionClassName,
    cardClassName,
    errorTextClassName,
    modalFieldLabelClassName,
    modalInputClassName,
    modalInvalidInputClassName,
    modalSaveButtonClassName,
    modalUnitClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardButtonClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
    tableSelectedRowClassName,
} from "@/components/owner/ownerClassNames";

// 센터 관리 보유 기구 탭 (Figma 2017:38612): 왼쪽 보유 기구 목록, 오른쪽 고른 기구의 수량 수정과 삭제
// 기구 이름과 분류는 이 센터에서 보일 값을 정한다. 공용 운동 목록은 바꾸지 않는다 (서버가 default_name, default_part 를 줄 때만)
// [기구 추가] 는 전체 운동 표(SettingsExerciseBoard)를 아래에 펼친다. 표에서 담고 빼는 기존 기능은 그대로다 (예비 시안)

// ponytail: 보유 기구를 한 번에 받는다. 500개를 넘는 센터가 생기면 페이지를 나눈다
const listParams = {ownership: 'owned', per_page: 500};

const maxQuantity = 999;
const maxNameLength = 50;

const readOnlyClassName = `flex items-center px-[12px] ${modalInputClassName} opacity-70`;

export default function SettingsEquipmentBoard({className = ''}) {
    const titleId = useId();
    const [selectedId, setSelectedId] = useState(null);
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);

    const listQuery = useQuery({
        queryKey: ['owner', 'exercises', 'owned-equipment'],
        queryFn: () => ownerExercisesApi.index(listParams).then(response => response.data),
    });
    const exercises = listQuery.data?.data ?? [];
    const totalQuantity = listQuery.data?.counts.total_quantity;
    const selected = exercises.find(exercise => exercise.id === selectedId) ?? exercises[0] ?? null;

    return (
        <div className={className}>
            <div className="grid grid-cols-2 items-start gap-[20px]">
                <section aria-labelledby={titleId} className={`p-[24px] ${cardClassName}`}>
                    <div className="flex items-start justify-between gap-[12px]">
                        <h2 id={titleId} className={settingsCardTitleClassName}>보유 기구</h2>
                        {totalQuantity !== undefined && <span className={brandBadgeClassName}>{`총 ${formatNumber(totalQuantity)}대`}</span>}
                    </div>
                    <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>센터에서 사용할 수 있는 기구와 수량을 관리합니다. 여기 담긴 기구만 트레이너앱 운동추가에 표시돼요.</p>

                    <ul aria-busy={listQuery.isLoading} className="mt-[20px] max-h-[420px] overflow-y-auto">
                        {listQuery.isLoading && Array.from({length: 6}, (_, index) => (
                            <li key={index} className="px-[12px] py-[14px]"><Skeleton className="h-[14px] w-full rounded-[4px]"/></li>
                        ))}
                        {listQuery.isSuccess && exercises.length === 0 && (
                            <li><EmptyNotice className="px-[12px] py-[14px]">아직 보유 기구가 없어요</EmptyNotice></li>
                        )}
                        {exercises.map(exercise => {
                            const isSelected = exercise.id === selected.id;
                            return (
                                <li key={exercise.id} className={`border-b last:border-b-0 ${borderColorClassName}`}>
                                    <button type="button" aria-pressed={isSelected} onClick={() => setSelectedId(exercise.id)} className={`grid w-full cursor-pointer grid-cols-[minmax(0,2fr)_minmax(0,1fr)_56px_48px] items-center gap-[8px] rounded-[10px] px-[12px] py-[13px] text-left ${bodySmallClassName} ${isSelected ? tableSelectedRowClassName : ''}`}>
                                        <span className={`truncate font-bold ${primaryTextClassName}`}>{exercise.name}</span>
                                        <span className={`truncate ${secondaryTextClassName}`}>{FormatBodyPart[exercise.part]}</span>
                                        <span className={`text-right font-bold whitespace-nowrap ${primaryTextClassName}`}>{exercise.quantity === undefined ? '' : `${formatNumber(exercise.quantity)}대`}</span>
                                        <span className={`text-right whitespace-nowrap ${isSelected ? brandTextClassName : secondaryTextClassName}`}>{isSelected ? '선택됨' : '수정'}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>

                    <button type="button" aria-expanded={isLibraryOpen} onClick={() => setIsLibraryOpen(!isLibraryOpen)} className={`mt-[16px] w-full ${settingsCardButtonClassName}`}>
                        {isLibraryOpen ? '전체 운동 목록 닫기' : '기구 추가'}
                    </button>
                </section>

                {selected !== null && <EquipmentForm key={selected.id} exercise={selected}/>}
            </div>

            {isLibraryOpen && <SettingsExerciseBoard className="mt-[20px]"/>}
        </div>
    );
}

function EquipmentForm({exercise}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    // 고치기 전에는 null 이고 저장된 수량을 보여 준다
    const [draft, setDraft] = useState(null);
    const [draftPart, setDraftPart] = useState(null);
    const [draftName, setDraftName] = useState(null);
    const hasQuantity = exercise.quantity !== undefined;
    // 예전 서버는 분류를 저장하지 않는다
    const canEditPart = hasQuantity && exercise.default_part !== undefined;
    const part = draftPart ?? exercise.part;
    // 예전 서버는 이름을 저장하지 않는다
    const canEditName = hasQuantity && exercise.default_name !== undefined;
    const name = draftName ?? exercise.name;
    const value = draft ?? String(exercise.quantity ?? '');
    const isInvalid = draft !== null && (draft === '' || Number(draft) < 1);
    const isDirty = (draft !== null && draft !== String(exercise.quantity)) || part !== exercise.part || name.trim() !== exercise.name;
    const reset = () => {
        setDraft(null);
        setDraftPart(null);
        setDraftName(null);
    };
    const refresh = () => queryClient.invalidateQueries({queryKey: ['owner', 'exercises']});

    // 실패 문구는 axiosInstance 가 띄운다
    const saveMutation = useMutation({
        // 이름은 손댔을 때만 보낸다. 비워 보내면 공용 이름으로 돌아간다
        mutationFn: () => ownerCenterExercisesApi.update(exercise.id, {quantity: Number(value), ...(canEditPart && {part}), ...(canEditName && draftName !== null && {name: draftName.trim()})}),
        onSuccess: async () => {
            await refresh();
            reset();
            showToast('기구 정보를 저장했습니다.');
        },
        onError: refresh,
    });
    const deleteMutation = useMutation({
        mutationFn: () => ownerCenterExercisesApi.destroy({exercise_ids: [exercise.id]}),
        onSettled: refresh,
    });
    const isPending = saveMutation.isPending || deleteMutation.isPending;

    const remove = async () => {
        const isConfirmed = await showConfirm({
            title: `'${exercise.name}' 을 보유 기구에서 삭제할까요?`,
            description: '트레이너앱 운동추가에 표시되지 않아요. 이 운동으로 작성된 루틴과 수업일지는 그대로 남아요.',
            confirmLabel: '삭제하기',
            isDestructive: true,
        });
        if (isConfirmed) deleteMutation.mutate();
    };

    return (
        <div>
            <section aria-labelledby={`${fieldId}-title`} className={`p-[24px] ${cardClassName}`}>
                <h2 id={`${fieldId}-title`} className={settingsCardTitleClassName}>기구 수정</h2>
                <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>{canEditName ? '선택한 기구의 이름, 분류, 보유 수량을 변경합니다. 이름과 분류는 이 헬스장에만 적용돼요.' : canEditPart ? '선택한 기구의 분류와 보유 수량을 변경합니다. 분류는 이 헬스장에만 적용돼요.' : '선택한 기구의 보유 수량을 변경합니다. 기구 이름과 분류는 모든 헬스장이 함께 써서 바꿀 수 없어요.'}</p>

                {canEditName ? (
                    <>
                        <label htmlFor={`${fieldId}-name`} className={`mt-[20px] ${modalFieldLabelClassName}`}>기구 이름</label>
                        <input id={`${fieldId}-name`} type="text" autoComplete="off" maxLength={maxNameLength} value={name} placeholder={exercise.default_name} onChange={event => setDraftName(event.target.value)} className={`px-[12px] ${modalInputClassName}`}/>
                        <p className={`mt-[4px] break-keep ${captionClassName} ${secondaryTextClassName}`}>{`공용 이름: ${exercise.default_name}. 비우고 저장하면 공용 이름을 써요. 이미 저장한 루틴과 수업일지의 이름은 바뀌지 않아요.`}</p>
                    </>
                ) : (
                    <>
                        <p className={`mt-[20px] ${modalFieldLabelClassName}`}>기구 이름</p>
                        <p className={readOnlyClassName}>{exercise.name}</p>
                    </>
                )}

                {canEditPart ? (
                    <>
                        <label htmlFor={`${fieldId}-part`} className={`mt-[14px] ${modalFieldLabelClassName}`}>분류</label>
                        <select id={`${fieldId}-part`} value={part} onChange={event => setDraftPart(event.target.value)} className={`px-[8px] ${modalInputClassName}`}>
                            {Object.entries(FormatBodyPart).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                        </select>
                    </>
                ) : (
                    <>
                        <p className={`mt-[14px] ${modalFieldLabelClassName}`}>분류</p>
                        <p className={readOnlyClassName}>{FormatBodyPart[exercise.part]}</p>
                    </>
                )}

                {hasQuantity && (
                    <>
                        <label htmlFor={`${fieldId}-quantity`} className={`mt-[14px] ${modalFieldLabelClassName}`}>보유 수량</label>
                        <div className="relative">
                            <input
                                id={`${fieldId}-quantity`}
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                aria-invalid={isInvalid}
                                value={value}
                                onChange={event => setDraft(limitString(extractNumber(event.target.value), String(maxQuantity).length))}
                                className={`pr-[39px] pl-[12px] ${isInvalid ? modalInvalidInputClassName : modalInputClassName}`}
                            />
                            <span className={`right-[12px] ${modalUnitClassName}`}>대</span>
                        </div>
                        {isInvalid && <p className={`mt-[4px] font-semibold ${captionClassName} ${errorTextClassName}`}>1대 이상 입력해주세요</p>}
                    </>
                )}

                <div className={`mt-[24px] flex items-center justify-between gap-[12px] border-t pt-[20px] ${borderColorClassName}`}>
                    <div className="min-w-0">
                        <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>목록에서 삭제</p>
                        <p className={`mt-[2px] break-keep ${captionClassName} ${secondaryTextClassName}`}>센터에 더 이상 없는 기구만 삭제해 주세요.</p>
                    </div>
                    <button type="button" disabled={isPending} onClick={remove} className={settingsCardButtonClassName}>기구 삭제</button>
                </div>
            </section>

            {hasQuantity && (
                <div className="mt-[20px] flex justify-end gap-[8px]">
                    <button type="button" disabled={(draft === null && draftPart === null && draftName === null) || isPending} onClick={reset} className={`min-w-[130px] ${settingsCardButtonClassName}`}>취소</button>
                    <button type="button" disabled={!isDirty || isInvalid || isPending} onClick={() => saveMutation.mutate()} className={`min-w-[167px] ${modalSaveButtonClassName}`}>변경 사항 저장</button>
                </div>
            )}
        </div>
    );
}
