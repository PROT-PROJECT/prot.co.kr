'use client';

import {Suspense} from "react";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import TrainerCard, {TrainerCardSkeleton} from "@/components/user/TrainerCard";
import TrainerCategoryChips from "@/components/user/TrainerCategoryChips";
import TrainerFilter from "@/components/user/TrainerFilter";
import TrainerSearch from "@/components/user/TrainerSearch";
import UserEmptyState from "@/components/user/UserEmptyState";
import useQueryForm from "@/hooks/useQueryForm";
import useTrainerListQuery from "@/hooks/useTrainerListQuery";
import {FormatTrainerSpecialty, MemberTrainerSpecialties} from "@/enums/types";
import {DEFAULT_TRAINER_SORT} from "@/lib/util/constants";
import {getTotal, toggleEnumValue} from "@/lib/util/utils";

// 회원앱 트레이너 전체 탐색(/trainers)과 등록한 트레이너(/trainers/mine)의 검색창, 분야 칩, 목록 제목과 필터, 트레이너 카드 목록
// 목록은 GET /api/trainers (무한 스크롤)다. 등록한 트레이너는 is_mine 1 을 같이 보낸다 (06 화면별 API 21, 24)
// 검색어(word), 분야(specialties), 경력(career_range), 예약 가능 시간(start_hour, end_hour), 정렬(order_by)은 목록 조건이라 주소에 둔다 (useQueryForm)
//   분야 칩과 검색필터의 전문분야는 같은 specialties 다. 시간 조건이 없으면 start_hour, end_hour 를 빈 값으로 보낸다
// 목록 쿼리 설정(staleTime 0 등)은 이름 검색 시트 결과와 같은 키를 쓰여서 useTrainerListQuery 한 곳에 둔다
// 주소의 조건을 읽어서(useSearchParams) Suspense 로 감싸고, 감싸는 동안은 기본 조건의 검색창, 칩과 카드 자리를 그린다

// 화면마다 다른 자리와 문구. all: 트레이너 전체 탐색(1:7887), mine: 등록한 트레이너(1:8371)
const layouts = {
    all: {searchClassName: 'mt-[11px]', sectionClassName: 'mt-[16px]', title: '예약 가능', hasCategoryChips: true, emptyNotice: '아직 활동 중인 트레이너가 없어요'},
    mine: {searchClassName: 'mt-[8px]', sectionClassName: 'mt-[14px]', title: '등록한 트레이너', hasCategoryChips: false, emptyNotice: '아직 등록한 트레이너가 없어요'},
};

// 분야 칩. 전체(분야 조건 없음, 06 프론트 연동 3) 뒤에 MemberTrainerSpecialties 를 둔다 (Figma 1:7887 의 전체, 다이어트, 재활, 바디프로필)
// 분야는 검색필터 전문분야처럼 여러 개 고를 수 있다. 분야 칩을 누르면 켜고 끄고, [전체] 를 누르거나 모두 끄면 분야 조건이 없다
const allSpecialties = MemberTrainerSpecialties;

const ALL_CATEGORY_KEY = '';

const categories = [
    {key: ALL_CATEGORY_KEY, label: '전체'},
    ...allSpecialties.map(specialty => ({key: specialty, label: FormatTrainerSpecialty[specialty]})),
];

// 목록 조건의 처음 값. 정렬은 만족 회원 많은순이 기본이다 (TRAINER_SORT_OPTIONS)
const initialForm = {
    word: '',
    specialties: [],
    career_range: '',
    start_hour: '',
    end_hour: '',
    order_by: DEFAULT_TRAINER_SORT,
};

// 등록한 트레이너는 is_mine 1 이 늘 들어간다. 처음 값과 같아 주소에는 나오지 않는다
const myTrainerInitialForm = {...initialForm, is_mine: 1};

// 카드를 받기 전에 그리는 카드 수 (Figma 첫 화면에 보이는 카드 4장)
const SKELETON_CARD_COUNT = 4;

const listClassName = 'mt-[3px] flex flex-col gap-[8px]';

// 검색창, 분야 칩, 목록 제목과 필터. children 은 제목 아래 목록 자리다
// hasSectionTitle 이 false 면 목록 제목과 필터 버튼을 숨긴다 (Figma 빈 화면에는 제목이 없다. 검색필터 시트가 열려 있을 수 있어 TrainerFilter 는 남긴다)
function TrainerBoardFrame({layout, form, setForm, hasSectionTitle = true, children}) {
    const selectedCategoryKeys = form.specialties.length === 0 ? [ALL_CATEGORY_KEY] : form.specialties;

    const selectCategory = (categoryKey) => setForm({
        specialties: categoryKey === ALL_CATEGORY_KEY ? [] : toggleEnumValue(form.specialties, categoryKey, allSpecialties),
    });

    return (
        <>
            {/* PROT / Search (Kind=Search 1) */}
            <div className={`${layout.searchClassName} px-[20px]`}>
                <TrainerSearch form={form} setForm={setForm}/>
            </div>

            {layout.hasCategoryChips && (
                <TrainerCategoryChips categories={categories} selectedCategoryKeys={selectedCategoryKeys} onSelect={selectCategory}/>
            )}

            <section className={`${layout.sectionClassName} px-[20px]`}>
                <div className={`flex items-center justify-between ${hasSectionTitle ? 'pr-[4px] pl-[10px]' : ''}`}>
                    {hasSectionTitle && <h2 className="font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{layout.title}</h2>}
                    <TrainerFilter form={form} setForm={setForm} isButtonHidden={!hasSectionTitle}/>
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

// 주소의 조건을 읽기 전 모습. 누를 수 없게(inert) 기본 조건으로 그린다
function TrainerBoardSkeleton({layout, boardInitialForm}) {
    return (
        <div inert="">
            <TrainerBoardFrame layout={layout} form={boardInitialForm}>
                <TrainerCardListSkeleton/>
            </TrainerBoardFrame>
        </div>
    );
}

// query: useTrainerListQuery 의 결과, emptyNotice: 조건 없이 비었을 때 문구, isMine: 등록한 트레이너 화면, onReset: 조건 지우기
// isEmpty: 확인을 마친 목록이 비었는지, hasCondition: 이름, 분야, 경력, 시간 조건 중 하나라도 있는지
function TrainerCardList({query, emptyNotice, isMine, isEmpty, hasCondition, onReset}) {
    const {data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = query;

    // 오프라인이면 받지 못한 채 멈춰 있어(data 없음) isLoading 이 아니라 isPending 으로 본다
    if (isPending) return <TrainerCardListSkeleton/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 선택한 헬스장이 없다는 거절은 CenterGuard 가 내 정보를 다시 받은 뒤 띄우거나 센터 선택으로 보낸다
    if (isError) return null;

    // 0건인데 아직 확인 중이면(isEmpty 아님) 빈 문구를 고르지 않고 받기 전 자리를 그린다
    if (getTotal(data) === 0 && !isEmpty) return <TrainerCardListSkeleton/>;

    if (isEmpty) {
        if (hasCondition) {
            return <UserEmptyState className="mt-[130px]" title="조건에 맞는 트레이너가 없어요" description={'이름을 다시 입력하거나\n설정한 검색 조건을 지워 보세요.'} actionLabel="검색 조건 초기화" onAction={onReset}/>;
        }
        if (isMine) {
            return <UserEmptyState className="mt-[170px]" title="등록한 트레이너가 없어요" description={'선생님에게 받은 등록 코드가 있다면\n지금 등록해 주세요.'} actionLabel="트레이너 등록" href="/sign-up/trainer"/>;
        }
        return <EmptyNotice className="mt-[24px] text-center">{emptyNotice}</EmptyNotice>;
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

function TrainerBoardContent({layout, boardInitialForm, isMine}) {
    const {form, setForm} = useQueryForm(boardInitialForm);
    const query = useTrainerListQuery(form);
    // 확인 중인 빈 결과는 빈 것으로 보지 않는다: 조건을 바꾼 뒤의 이전 빈 결과(keepPreviousData), 등록 직후 캐시의 0건
    const isChecking = query.isPlaceholderData || (query.fetchStatus !== 'idle' && !query.isFetchedAfterMount);
    const isEmpty = !query.isPending && !query.isError && !isChecking && getTotal(query.data) === 0;
    const hasCondition = Boolean(form.word || form.specialties.length > 0 || form.career_range || form.start_hour);
    // 조건 없이 비어 안내 한 줄만 보이는 전체 탐색은 시안이 없어 제목을 남긴다
    const hasSectionTitle = !isEmpty || (!hasCondition && !isMine);

    return (
        <TrainerBoardFrame layout={layout} form={form} setForm={setForm} hasSectionTitle={hasSectionTitle}>
            <TrainerCardList query={query} emptyNotice={layout.emptyNotice} isMine={isMine} isEmpty={isEmpty} hasCondition={hasCondition} onReset={() => setForm(boardInitialForm)}/>
        </TrainerBoardFrame>
    );
}

// isMine: 등록한 트레이너 화면이면 true
export default function UserTrainerBoard({isMine = false}) {
    const layout = isMine ? layouts.mine : layouts.all;
    const boardInitialForm = isMine ? myTrainerInitialForm : initialForm;

    return (
        <Suspense fallback={<TrainerBoardSkeleton layout={layout} boardInitialForm={boardInitialForm}/>}>
            <TrainerBoardContent layout={layout} boardInitialForm={boardInitialForm} isMine={isMine}/>
        </Suspense>
    );
}
