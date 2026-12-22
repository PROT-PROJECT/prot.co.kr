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

// 대표 웹 설정 보유 기구 탭의 운동 표 (고객 요청 12-11, 정해야할것 09-A). Figma 에 없는 화면이라 회원 관리 목록 카드(UserBoard)의 도구 줄, 표, 페이지 번호 모양을 그대로 쓴다
// 관리자가 등록한 운동 라이브러리 전체를 보여주고, 그 가운데 지금 센터가 가진 운동(보유 기구)을 고른다. 보유 기구만 트레이너앱 운동추가에 표시된다
//   트레이너가 앱의 기구 라이브러리에서 가져온 운동도 보유 기구에 들어가 이 표에 보유로 보인다. 라이브러리에 없는 운동은 관리자가 등록한다 (정해야할것 09-N)
// 보유 탭, 부위, 검색어, 페이지는 주소(?ownership=, ?part=, ?word=, ?page=)에 둬서 뒤로가기, 새로고침에도 남고, 그대로 운동 표 조회에 넘긴다
//   표: GET /api/owner/exercises (10개씩). 탭 숫자는 같은 응답의 counts(부위, 검색어만 건 전체와 보유 운동 수. 미보유는 둘의 차)다
//   받기 전과 탭, 부위, 검색어, 페이지를 바꿔 새로 받는 동안에는 표 행, 개수 글자 자리에 스켈레톤을 둔다. 탭 숫자는 처음 받기 전에만 스켈레톤을 두고, 그 뒤로는 앞 숫자를 두었다가 바꾼다
//   주소에 없는 탭, 부위 값은 전체, 1보다 작은 페이지는 1 로 본다. 마지막 페이지보다 큰 페이지를 열면 마지막 페이지로 옮긴다
// 보유 스위치: 그 운동 하나를 보유 기구에 넣고(POST /api/owner/center-exercises) 뺀다(DELETE). 바꾸는 동안 그 행 스위치는 누를 수 없다
// 보유 기구로 추가, 보유 기구에서 제외: 표에서 고른 운동을 한 번에 넣고 뺀다. 고르기 칸 모양은 회원 관리 표와 같다 (OwnerTableParts)
//   고른 운동이 없거나 바꿀 운동이 없으면(모두 이미 보유, 모두 미보유) 알림만 띄운다. 제외는 트레이너앱 운동추가에서 빠지는 일이라 공용 확인 모달로 한 번 묻는다
//   넣고 빼면 운동 표를 다시 받고 고른 운동을 비운다. 보유 기구에서 빼도 그 운동으로 작성한 루틴, 수업일지는 그대로다
//   관리자가 그사이 지운 운동을 넣으면 서버 문구('없는 운동입니다.')가 알림으로 뜬다

// 보유 탭. 전체는 주소에 값을 두지 않는다 (서버 Exercise::OWNERSHIPS). getCount 는 탭 숫자다
const ownershipTabs = [
    {key: '', label: '전체', getCount: counts => counts.total},
    {key: 'owned', label: '보유', getCount: counts => counts.owned},
    {key: 'not_owned', label: '미보유', getCount: counts => counts.total - counts.owned},
];

// 부위 고르는 칸의 항목. 전체(빈 값)는 OwnerSelect 의 emptyOptionLabel 이다. 관리자가 등록할 수 있는 부위를 모두 둔다
const partOptions = toSelectOptions(Object.values(BodyPart), FormatBodyPart);

// 한 페이지 행 수 (서버 기본 10). 받기 전 스켈레톤 행 수도 같다
const skeletonRowCount = 10;

// 표 칸 자리 (카드 테두리 안쪽 기준). 고르기 칸은 회원 관리 표와 같은 49.81px 이고, 운동과 기구 칸이 화면 폭을 따라 늘고 준다
const columnsClassName = 'grid grid-cols-[49.81px_minmax(0,3fr)_minmax(0,3fr)_120px_96px]';

const rowClassName = `h-[62.67px] items-start border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`;

// 부위 고르는 칸. 회원 관리 정렬 표시(OwnerSortLabel)와 같은 높이 36px, 글자 Label small SemiBold(12px) 상자에 오른쪽 화살표 자리를 비운다 (관리자 목록 고르는 칸과 같다)
const partSelectClassName = `flex h-[36px] max-w-[160px] min-w-0 items-center rounded-[10px] border pr-[36.5px] pl-[14.5px] text-left font-semibold ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`;

// 보유 기구에서 제외 버튼 (회원 관리 일괄 연동과 같은 PROT / Controls Kind=Secondary)
const removeButtonClassName = `flex h-[39px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-[var(--prot-color-brand-primary)] px-[15px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] disabled:cursor-default dark:border-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${surfaceClassName}`;

// 보유 기구로 추가 버튼 (회원 관리 회원 추가와 같은 PROT / Controls Kind=Add trailing)
const addButtonClassName = `flex h-[38px] flex-none cursor-pointer items-center justify-center gap-[var(--prot-shared-itemspacing-4,4px)] rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-brand-primary)] px-[15px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

// 빈 표 안내. 조건이 없으면 라이브러리나 보유 기구가 아직 없다는 안내다
const getEmptyText = (form) => {
    if (form.word !== '' || form.part !== '') return '조건에 맞는 운동이 없어요';
    if (form.ownership === 'owned') return '아직 보유 기구가 없어요';
    if (form.ownership === 'not_owned') return '라이브러리의 운동을 모두 보유 기구로 추가했어요';
    return '아직 등록된 운동이 없어요';
};

// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
// className: 바깥 여백
export default function SettingsExerciseBoard({className = ''}) {
    const titleId = useId();
    const partSelectId = useId();
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({ownership: '', part: '', page: 1});
    const queryClient = useQueryClient();

    // 주소에 없는 탭, 부위 값이 들어오면 전체를 고른다
    const selectedOwnership = ownershipTabs.some(tab => tab.key === form.ownership) ? form.ownership : '';
    const selectedPart = partOptions.some(option => option.value === form.part) ? form.part : '';
    const page = Math.max(form.page, 1);
    const listParams = {...form, ownership: selectedOwnership, part: selectedPart, page};

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    const listQuery = useQuery({
        queryKey: ['owner', 'exercises', listParams],
        queryFn: () => ownerExercisesApi.index(listParams).then(response => response.data),
    });
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    // 탭, 부위, 검색어, 페이지를 바꿔 새 목록을 받는 동안(isPlaceholderData)에는 이전 행 대신 스켈레톤을 둔다
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const exercises = listQuery.data === undefined ? null : listQuery.data.data;
    // 고른 운동. 표에 행이 보일 때만 고를 수 있고, 탭, 부위, 검색어, 페이지가 바뀌면 비운다
    const selection = useTableRowSelection(isListLoading ? null : exercises, JSON.stringify(listParams));

    // 보유 기구에 넣고 뺀다. exerciseIds: 바꿀 운동, isOwned: 넣으면 true. 바뀐 보유 여부와 탭 숫자를 다시 받는다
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

    // 트레이너앱 운동추가에서 빠지는 일이라 한 번 묻는다. 확인 화면은 Figma 에 없다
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
        // 처음 받기 전에는 숫자 자리에 스켈레톤을 두고, 받지 못하면 탭 이름만 둔다
        label: listQuery.isLoading ? <>{tab.label}<CountSkeleton/></> : (counts === null ? tab.label : `${tab.label} ${tab.getCount(counts)}`),
    }));

    return (
        <section aria-labelledby={titleId} className={`${cardClassName} ${className}`}>
            {/* 카드 제목과 설명. 넣고 빼기 전에 알아야 하는 안내라 툴팁이 아닌 화면 글로 둔다 */}
            <div className="px-[19.48px] pt-[18px]">
                <h2 id={titleId} className={settingsCardTitleClassName}>보유 기구</h2>
                <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>보유 기구로 추가하신 운동만 트레이너앱 운동추가에 표시돼요. 트레이너가 앱의 기구 라이브러리에서 추가한 운동도 보유 기구에 포함돼요.</p>
            </div>

            {/* 도구 줄 (회원 관리 목록 카드와 같은 높이, 여백) */}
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
                    {/* 부위 고르는 칸. 목록은 칸 오른쪽 끝에 맞춰 펼친다 */}
                    <span className={`relative flex min-w-0 flex-none ${selectGroupClassName}`}>
                        <OwnerSelect id={partSelectId} label="부위" isLabelHidden value={selectedPart} options={partOptions} emptyOptionLabel="부위 전체" onChange={selectPart} align="end" className={partSelectClassName}>
                            <span className="min-w-0 truncate">{selectedPart === '' ? '부위 전체' : FormatBodyPart[selectedPart]}</span>
                        </OwnerSelect>
                        <ThemeImg className={`pointer-events-none absolute top-[11px] right-[15.5px] size-[14px] ${selectChevronClassName}`} src="/images/owner-common/icon_chevron_down.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>
                    </span>
                    {/* 검색어는 서버 규칙(word max 500)보다 짧은 운동 이름, 기구 칸 길이(50자)까지 쓴다 */}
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
                        {/* 운동 이름과 기구는 관리자가 등록한 값이라 칸 폭을 넘으면 말줄임한다 (표 글자 클래스의 truncate) */}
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

            {/* 운동 수와 페이지 번호 (회원 관리 목록 카드와 같은 자리). 받기 전에는 개수 글자 자리에 스켈레톤을 둔다 */}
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
