'use client';

import ThemeImg from "@/components/ThemeImg";
import useQueryForm from "@/hooks/useQueryForm";
import {badgeChipClassName, otherBadgeChipClassName, primaryTextClassName, selectedBadgeChipClassName} from "@/components/trainer/trainerClassNames";
import {BodyPart, FormatBodyPart} from "@/enums/types";
import useDragScroll from "@/hooks/useDragScroll";

// 트레이너앱 운동 추가의 검색 입력칸과 부위 칩. Figma 운동추가_트레이너(1:12649), 다크(31:28663)
// 검색어와 부위는 목록을 거르는 값이라 주소(?word=, ?part=)에 둬서 뒤로가기, 새로고침에도 남는다 (회원 목록과 같은 방식)
// Figma 는 하체 칩이 골라진 모습이다. 이전 화면에서 고른 대상 부위로 시작하는 것으로 보이지만 넘겨받을 값이 없어서 전체로 시작한다
// 검색 결과 화면이 Figma 에 없어서 입력칸으로 둔다
// 주소의 form(part, word)을 운동 목록(ExercisePicker)이 그대로 GET /api/trainer/exercises 에 넘긴다 (설계 09 화면별 API 66). 기구 라이브러리(ExerciseLibraryPicker)는 GET /api/trainer/library-exercises 에 넘긴다

// 부위 칩. 전체는 주소에 값을 두지 않는다. Figma 칩은 전신 없이 일곱 개다
export const exercisePartChips = [
    {key: '', label: '전체'},
    ...[BodyPart.LOWER, BodyPart.UPPER, BodyPart.CHEST, BodyPart.BACK, BodyPart.SHOULDER, BodyPart.CORE, BodyPart.CARDIO].map(key => ({key, label: FormatBodyPart[key]})),
];

// 주소의 부위 값. 칩에 없는 값이 들어오면 전체('')로 본다 (그대로 보내면 서버가 422 로 거절한다)
export const getExercisePart = (part) => (exercisePartChips.some(chip => chip.key === part) ? part : '');

// 운동추가(ExercisePicker), 기구 라이브러리(ExerciseLibraryPicker) 목록이 API 에 넘기는 주소의 검색어, 부위
export function useExerciseSearchParams() {
    const {form} = useQueryForm({part: '', word: ''});
    return {...form, part: getExercisePart(form.part)};
}

export default function ExerciseFilter() {
    const dragScrollRef = useDragScroll();

    // 검색하면 결과 목록이 키보드에 가리지 않게 키보드를 내린다
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({part: '', word: ''}, {closeKeyboardOnSearch: true});
    const selectedPart = getExercisePart(form.part);

    return (
        <>
            {/* PROT / Search (Kind=Search 3). 테두리가 있어서 여백은 출력의 대체값이 아니라 변수 이름의 값(17.571, 3.571, 0)을 쓴다. 다크 시안은 테두리가 진하고 그림자가 없다 */}
            <form role="search" onSubmit={search} className="mt-[10px]">
                <label className="flex h-[52px] w-full items-center gap-[var(--prot-shared-itemspacing-10,10px)] rounded-[var(--prot-shared-cornerradius-100,100px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[17.571px] pt-[3.571px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
                    <ThemeImg className="flex-none" src="/images/app-common/icon_search.svg" darkSrc="/images/app-common/icon_search_dark.svg" width={18} height={18} alt=""/>
                    <input
                        type="text"
                        name="word"
                        enterKeyHint="search"
                        value={searchTerm}
                        onChange={onWordChange}
                        placeholder="기구/운동명 검색"
                        aria-label="기구/운동명 검색"
                        className={`min-w-0 flex-1 bg-transparent font-medium text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] outline-none placeholder:text-[color:var(--prot-light-text-tertiary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)] ${primaryTextClassName}`}
                    />
                </label>
            </form>

            {/* Figma 칩 줄은 화면 폭 전체가 가로로 스크롤되고 칩은 양옆 20px 안쪽에서 시작한다. 줄 높이가 칩보다 8px 만 커서 스크롤바가 칩을 가리지 않게 숨긴다 */}
            <div ref={dragScrollRef} role="group" aria-label="부위" className="-mx-[20px] mt-[10px] flex gap-[6px] overflow-x-auto px-[20px] py-[4px] scrollbar-hidden">
                {exercisePartChips.map(chip => {
                    const isSelected = chip.key === selectedPart;
                    return (
                        <button key={chip.key} type="button" aria-pressed={isSelected} onClick={() => setForm({part: chip.key})} className={`${badgeChipClassName} ${isSelected ? selectedBadgeChipClassName : otherBadgeChipClassName}`}>
                            {chip.label}
                        </button>
                    );
                })}
            </div>
        </>
    );
}
