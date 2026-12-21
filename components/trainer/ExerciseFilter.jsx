'use client';

import ThemeImg from "@/components/ThemeImg";
import useQueryForm from "@/hooks/useQueryForm";
import {badgeChipClassName, otherBadgeChipClassName, primaryTextClassName, selectedBadgeChipClassName} from "@/components/trainer/trainerClassNames";
import {BodyPart, FormatBodyPart} from "@/enums/types";
import useDragScroll from "@/hooks/useDragScroll";

export const exercisePartChips = [
    {key: '', label: '전체'},
    ...[BodyPart.LOWER, BodyPart.UPPER, BodyPart.CHEST, BodyPart.BACK, BodyPart.SHOULDER, BodyPart.CORE, BodyPart.CARDIO].map(key => ({key, label: FormatBodyPart[key]})),
];

export const getExercisePart = (part) => (exercisePartChips.some(chip => chip.key === part) ? part : '');

export function useExerciseSearchParams() {
    const {form} = useQueryForm({part: '', word: ''});
    return {...form, part: getExercisePart(form.part)};
}

export default function ExerciseFilter() {
    const dragScrollRef = useDragScroll();

    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({part: '', word: ''}, {closeKeyboardOnSearch: true});
    const selectedPart = getExercisePart(form.part);

    return (
        <>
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
