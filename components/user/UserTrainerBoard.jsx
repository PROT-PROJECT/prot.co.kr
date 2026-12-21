'use client';

import {Suspense} from "react";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import TrainerCard, {TrainerCardSkeleton} from "@/components/user/TrainerCard";
import TrainerCategoryChips from "@/components/user/TrainerCategoryChips";
import TrainerFilter from "@/components/user/TrainerFilter";
import TrainerSearch from "@/components/user/TrainerSearch";
import useQueryForm from "@/hooks/useQueryForm";
import useTrainerListQuery from "@/hooks/useTrainerListQuery";
import {FormatTrainerSpecialty, TrainerSpecialty} from "@/enums/types";
import {DEFAULT_TRAINER_SORT} from "@/lib/util/constants";
import {getTotal, toggleEnumValue} from "@/lib/util/utils";

const layouts = {
    all: {searchClassName: 'mt-[11px]', sectionClassName: 'mt-[16px]', title: '예약 가능', hasCategoryChips: true, emptyNotice: '아직 활동 중인 트레이너가 없어요'},
    mine: {searchClassName: 'mt-[8px]', sectionClassName: 'mt-[24px]', title: '등록한 트레이너', hasCategoryChips: false, emptyNotice: '아직 등록한 트레이너가 없어요'},
};

const allSpecialties = Object.values(TrainerSpecialty);

const ALL_CATEGORY_KEY = '';

const categories = [
    {key: ALL_CATEGORY_KEY, label: '전체'},
    ...allSpecialties.map(specialty => ({key: specialty, label: FormatTrainerSpecialty[specialty]})),
];

const initialForm = {
    word: '',
    specialties: [],
    career_range: '',
    start_hour: '',
    end_hour: '',
    order_by: DEFAULT_TRAINER_SORT,
};

const myTrainerInitialForm = {...initialForm, is_mine: 1};

const SKELETON_CARD_COUNT = 4;

const listClassName = 'mt-[3px] flex flex-col gap-[8px]';

function TrainerBoardFrame({layout, form, setForm, children}) {
    const selectedCategoryKeys = form.specialties.length === 0 ? [ALL_CATEGORY_KEY] : form.specialties;

    const selectCategory = (categoryKey) => setForm({
        specialties: categoryKey === ALL_CATEGORY_KEY ? [] : toggleEnumValue(form.specialties, categoryKey, allSpecialties),
    });

    return (
        <>
            <div className={`${layout.searchClassName} px-[20px]`}>
                <TrainerSearch form={form} setForm={setForm}/>
            </div>

            {layout.hasCategoryChips && (
                <TrainerCategoryChips categories={categories} selectedCategoryKeys={selectedCategoryKeys} onSelect={selectCategory}/>
            )}

            <section className={`${layout.sectionClassName} px-[20px]`}>
                <div className="flex items-center justify-between pr-[4px] pl-[10px]">
                    <h2 className="font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{layout.title}</h2>
                    <TrainerFilter form={form} setForm={setForm}/>
                </div>
                {children}
            </section>
        </>
    );
}

function TrainerCardListSkeleton() {
    return (
        <ul aria-busy="true" className={listClassName}>
            {Array.from({length: SKELETON_CARD_COUNT}, (_, index) => (
                <li key={index}>
                    <TrainerCardSkeleton/>
                </li>
            ))}
        </ul>
    );
}

function TrainerBoardSkeleton({layout, boardInitialForm}) {
    return (
        <div inert="">
            <TrainerBoardFrame layout={layout} form={boardInitialForm}>
                <TrainerCardListSkeleton/>
            </TrainerBoardFrame>
        </div>
    );
}

function TrainerCardList({form, emptyNotice}) {
    const {data, isLoading, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useTrainerListQuery(form);

    if (isLoading) return <TrainerCardListSkeleton/>;

    if (isError) return null;

    if (getTotal(data) === 0) {
        if (isPlaceholderData) return <TrainerCardListSkeleton/>;

        const hasCondition = Boolean(form.word || form.specialties.length > 0 || form.career_range || form.start_hour);

        return <EmptyNotice className="mt-[24px] text-center">{hasCondition ? '조건에 맞는 트레이너가 없어요' : emptyNotice}</EmptyNotice>;
    }

    return (
        <>
            <ul className={listClassName}>
                <InfiniteList data={data} renderer={trainer => (
                    <li key={trainer.id}>
                        <TrainerCard trainer={trainer}/>
                    </li>
                )}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}

function TrainerBoardContent({layout, boardInitialForm}) {
    const {form, setForm} = useQueryForm(boardInitialForm);

    return (
        <TrainerBoardFrame layout={layout} form={form} setForm={setForm}>
            <TrainerCardList form={form} emptyNotice={layout.emptyNotice}/>
        </TrainerBoardFrame>
    );
}

export default function UserTrainerBoard({isMine = false}) {
    const layout = isMine ? layouts.mine : layouts.all;
    const boardInitialForm = isMine ? myTrainerInitialForm : initialForm;

    return (
        <Suspense fallback={<TrainerBoardSkeleton layout={layout} boardInitialForm={boardInitialForm}/>}>
            <TrainerBoardContent layout={layout} boardInitialForm={boardInitialForm}/>
        </Suspense>
    );
}
