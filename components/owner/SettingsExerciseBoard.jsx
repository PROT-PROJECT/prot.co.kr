'use client';

import {useId} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import CountSkeleton from "@/components/owner/CountSkeleton";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import OwnerSearchForm from "@/components/owner/OwnerSearchForm";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import OwnerStatusTabs from "@/components/owner/OwnerStatusTabs";
import {OwnerRowCheckbox, OwnerTableHeadRow} from "@/components/owner/OwnerTableParts";
import useListPageClamp from "@/hooks/useListPageClamp";
import useQueryForm from "@/hooks/useQueryForm";
import useTableRowSelection from "@/hooks/useTableRowSelection";
import ownerCenterExercisesApi from "@/lib/api/owner/ownerCenterExercisesApi";
import ownerExercisesApi from "@/lib/api/owner/ownerExercisesApi";
import {BodyPart, FormatBodyPart} from "@/enums/types";
import {EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {formatListCountLabel, toSelectOptions} from "@/lib/util/utils";
import {
    borderColorClassName,
    cardClassName,
    labelSmallClassName,
    primaryTextClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
    surfaceClassName,
    tableHeaderLabelClassName,
    tableMainTextClassName,
    tableSelectedRowClassName,
    tableSubTextClassName,
} from "@/components/owner/ownerClassNames";

const ownershipTabs = [
    {key: '', label: '전체', getCount: counts => counts.total},
    {key: 'owned', label: '보유', getCount: counts => counts.owned},
    {key: 'not_owned', label: '미보유', getCount: counts => counts.total - counts.owned},
];

const partOptions = toSelectOptions(Object.values(BodyPart), FormatBodyPart);

const skeletonRowCount = 10;

const columnsClassName = 'grid grid-cols-[49.81px_minmax(0,3fr)_minmax(0,3fr)_120px_96px]';

const rowClassName = `h-[62.67px] items-start border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`;

const partSelectClassName = `flex h-[36px] max-w-[160px] min-w-0 items-center rounded-[10px] border pr-[36.5px] pl-[14.5px] text-left font-semibold ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`;

const removeButtonClassName = `flex h-[39px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-[var(--prot-color-brand-primary)] px-[15px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] disabled:cursor-default dark:border-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${surfaceClassName}`;

const addButtonClassName = `flex h-[38px] flex-none cursor-pointer items-center justify-center gap-[var(--prot-shared-itemspacing-4,4px)] rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-brand-primary)] px-[15px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

const getEmptyText = (form) => {
    if (form.word !== '' || form.part !== '') return '조건에 맞는 운동이 없어요';
    if (form.ownership === 'owned') return '아직 보유 기구가 없어요';
    if (form.ownership === 'not_owned') return '라이브러리의 운동을 모두 보유 기구로 추가했어요';
    return '아직 등록된 운동이 없어요';
};

export default function SettingsExerciseBoard({className = ''}) {
    const titleId = useId();
    const partSelectId = useId();
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({ownership: '', part: '', page: 1});
    const queryClient = useQueryClient();

    const selectedOwnership = ownershipTabs.some(tab => tab.key === form.ownership) ? form.ownership : '';
    const selectedPart = partOptions.some(option => option.value === form.part) ? form.part : '';
    const page = Math.max(form.page, 1);
    const listParams = {...form, ownership: selectedOwnership, part: selectedPart, page};

    const listQuery = useQuery({
        queryKey: ['owner', 'exercises', listParams],
        queryFn: () => ownerExercisesApi.index(listParams).then(response => response.data),
    });
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const exercises = listQuery.data === undefined ? null : listQuery.data.data;
    const selection = useTableRowSelection(isListLoading ? null : exercises, JSON.stringify(listParams));

    const ownershipMutation = useMutation({
        mutationFn: ({exerciseIds, isOwned}) => (isOwned
            ? ownerCenterExercisesApi.store({exercise_ids: exerciseIds})
            : ownerCenterExercisesApi.destroy({exercise_ids: exerciseIds})),
        onSuccess: (response, {isBulk}) => {
            if (isBulk) selection.clear();
        },
        onSettled: () => queryClient.invalidateQueries({queryKey: ['owner', 'exercises']}),
    });

    const isTogglingRow = exerciseId => ownershipMutation.isPending && ownershipMutation.variables.exerciseIds.includes(exerciseId);

    const addSelected = () => {
        if (selection.selectedRows.length === 0) {
            showAlert({title: '보유 기구로 추가할 운동을 선택해주세요'});
            return;
        }

        const exerciseIds = selection.selectedRows.filter(exercise => exercise.is_owned === 0).map(exercise => exercise.id);

        if (exerciseIds.length === 0) {
            showAlert({title: '선택하신 운동은 이미 보유 기구예요'});
            return;
        }

        ownershipMutation.mutate({exerciseIds, isOwned: true, isBulk: true});
    };

    const removeSelected = async () => {
        if (selection.selectedRows.length === 0) {
            showAlert({title: '보유 기구에서 제외할 운동을 선택해주세요'});
            return;
        }

        const exerciseIds = selection.selectedRows.filter(exercise => exercise.is_owned === 1).map(exercise => exercise.id);

        if (exerciseIds.length === 0) {
            showAlert({title: '선택하신 운동은 보유 기구가 아니에요'});
            return;
        }

        const isConfirmed = await showConfirm({
            title: `운동 ${exerciseIds.length}개를 보유 기구에서 제외할까요?`,
            description: '트레이너앱 운동추가에 표시되지 않아요. 이 운동으로 작성된 루틴과 수업일지는 그대로 남아요.',
            confirmLabel: '제외하기',
            isDestructive: true,
        });

        if (isConfirmed) ownershipMutation.mutate({exerciseIds, isOwned: false, isBulk: true});
    };

    const selectOwnership = ownershipKey => setForm({ownership: ownershipKey, page: 1});

    const selectPart = part => setForm({part, page: 1});

    const counts = listQuery.data === undefined ? null : listQuery.data.counts;
    const tabs = ownershipTabs.map(tab => ({
        key: tab.key,
        label: listQuery.isLoading ? <>{tab.label}<CountSkeleton/></> : (counts === null ? tab.label : `${tab.label} ${tab.getCount(counts)}`),
    }));

    return (
        <section aria-labelledby={titleId} className={`${cardClassName} ${className}`}>
            <div className="px-[19.48px] pt-[18px]">
                <h2 id={titleId} className={settingsCardTitleClassName}>보유 기구</h2>
                <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>보유 기구로 추가하신 운동만 트레이너앱 운동추가에 표시돼요. 트레이너가 앱의 기구 라이브러리에서 추가한 운동도 보유 기구에 포함돼요.</p>
            </div>

            <div className="flex h-[68px] items-start justify-between gap-[12px] border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pr-[10.12px] pl-[19.48px] dark:border-[var(--prot-dark-border-control)]">
                <OwnerStatusTabs
                    label="보유 여부"
                    tabs={tabs}
                    selectedKey={selectedOwnership}
                    onSelect={selectOwnership}
                    className="mt-[16px] items-center gap-[7.97px] p-[4px]"
                    tabClassName="gap-[4px] px-[8px]"
                />

                <div className="mt-[16.66px] flex min-w-0 items-center gap-[var(--prot-shared-itemspacing-6,6px)]">
                    <span className={`relative flex min-w-0 flex-none ${selectGroupClassName}`}>
                        <OwnerSelect id={partSelectId} label="부위" isLabelHidden value={selectedPart} options={partOptions} emptyOptionLabel="부위 전체" onChange={selectPart} align="end" className={partSelectClassName}>
                            <span className="min-w-0 truncate">{selectedPart === '' ? '부위 전체' : FormatBodyPart[selectedPart]}</span>
                        </OwnerSelect>
                        <ThemeImg className={`pointer-events-none absolute top-[11px] right-[15.5px] size-[14px] ${selectChevronClassName}`} src="/images/owner-common/icon_chevron_down.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>
                    </span>
                    <OwnerSearchForm label="기구/운동명 검색" searchTerm={searchTerm} onWordChange={onWordChange} onSubmit={search} maxLength={50}/>
                    <button type="button" disabled={ownershipMutation.isPending} onClick={removeSelected} className={removeButtonClassName}>
                        보유 기구에서 제외
                    </button>
                    <button type="button" disabled={ownershipMutation.isPending} onClick={addSelected} className={addButtonClassName}>
                        보유 기구로 추가
                        <Img className="size-[16px] flex-none" src="/images/owner-users/icon_add.svg" width={16} height={16} alt=""/>
                    </button>
                </div>
            </div>

            <div role="table" aria-label="운동" aria-busy={isListLoading}>
                <OwnerTableHeadRow
                    columnsClassName={columnsClassName}
                    selectAllLabel="운동 전체 고르기"
                    allCheckedState={selection.allCheckedState}
                    onToggleAll={selection.toggleAll}
                    isSelectAllDisabled={!selection.hasRows}
                >
                    <span role="columnheader" className={`mt-[14.245px] pr-[12px] ${tableHeaderLabelClassName}`}>운동</span>
                    <span role="columnheader" className={`mt-[14.245px] pr-[12px] ${tableHeaderLabelClassName}`}>기구</span>
                    <span role="columnheader" className={`mt-[14.245px] pr-[12px] ${tableHeaderLabelClassName}`}>부위</span>
                    <span role="columnheader" className={`mt-[14.245px] pr-[12px] ${tableHeaderLabelClassName}`}>보유</span>
                </OwnerTableHeadRow>

                {isListLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                    <div key={index} role="row" className={rowClassName}>
                        <span role="cell"/>
                        <span role="cell" className="pt-[24.335px] pr-[12px]"><Skeleton className="h-[14px] w-[120px] max-w-[80%] rounded-[4px]"/></span>
                        <span role="cell" className="pt-[24.335px] pr-[12px]"><Skeleton className="h-[12px] w-[96px] max-w-[80%] rounded-[4px]"/></span>
                        <span role="cell" className="pt-[24.335px] pr-[12px]"><Skeleton className="h-[12px] w-[32px] rounded-[4px]"/></span>
                        <span role="cell" className="pt-[19.33px]"><Skeleton className="h-[24px] w-[42px] rounded-[100px]"/></span>
                    </div>
                ))}

                {!isListLoading && exercises !== null && exercises.length === 0 && (
                    <EmptyNotice className="px-[19.48px] py-[20px]">{getEmptyText(listParams)}</EmptyNotice>
                )}

                {!isListLoading && exercises !== null && exercises.map(exercise => (
                    <div key={exercise.id} role="row" className={`${rowClassName} ${selection.isSelected(exercise.id) ? tableSelectedRowClassName : ''}`}>
                        <OwnerRowCheckbox label={`${exercise.name} 고르기`} isChecked={selection.isSelected(exercise.id)} onToggle={() => selection.toggle(exercise.id)}/>
                        <span role="cell" className="flex min-w-0 pt-[21.335px] pr-[12px]">
                            <span className={`font-semibold ${tableMainTextClassName}`}>{exercise.name}</span>
                        </span>
                        <span role="cell" className="flex min-w-0 pt-[22.335px] pr-[12px]">
                            <span className={tableSubTextClassName}>{exercise.equipment ?? EMPTY_CELL_LABEL}</span>
                        </span>
                        <span role="cell" className="flex min-w-0 pt-[22.335px] pr-[12px]">
                            <span className={tableSubTextClassName}>{FormatBodyPart[exercise.part]}</span>
                        </span>
                        <span role="cell" className="pt-[19.33px]">
                            <button
                                type="button"
                                role="switch"
                                aria-checked={exercise.is_owned === 1}
                                aria-label={`${exercise.name} 보유`}
                                onClick={() => ownershipMutation.mutate({exerciseIds: [exercise.id], isOwned: exercise.is_owned !== 1, isBulk: false})}
                                disabled={isTogglingRow(exercise.id)}
                                className="flex-none cursor-pointer rounded-full disabled:cursor-default"
                            >
                                <SwitchTrack isOn={exercise.is_owned === 1} size="small"/>
                            </button>
                        </span>
                    </div>
                ))}
            </div>

            <OwnerListFooter
                countLabel={isListLoading ? null : (listQuery.data === undefined ? '' : formatListCountLabel(listQuery.data.meta, '개'))}
                page={page}
                lastPage={listQuery.data === undefined ? 1 : listQuery.data.meta.last_page}
                onChangePage={nextPage => setForm({page: nextPage})}
                className="mt-[13.245px] pb-[11px]"
                countClassName="pl-[19.48px]"
                paginationClassName="mt-[3px]"
            />
        </section>
    );
}
