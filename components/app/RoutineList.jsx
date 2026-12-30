'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import InfiniteList from "@/components/InfiniteList";
import Skeleton from "@/components/app/Skeleton";
import {FormatBodyPart} from "@/enums/types";
import {formatHourMinutes} from "@/lib/util/utils";

// 트레이너 작성 루틴 카드 목록. Figma 루틴 카드 · 선택됨(1:7160), 루틴 카드 · 기본(1:7208) 상태 시안
// 카드를 누르면 그 카드가 선택되고, 선택된 카드에만 시작 버튼이 보인다 (Figma 프로토타입 연결은 없고 두 상태 시안만 있다). Figma 는 첫 카드가 선택된 상태다
// 회원앱 루틴 확인(components/user/UserRoutineList), 트레이너앱 회원 루틴(1:12432), 수업 루틴 선택(1:13164)이 같은 카드(Exercise 9, 19)라 RoutineCard 를 같이 쓴다
// 대표 웹 작성된 루틴 패널(components/owner/TrainerUserRoutinePanel)은 같은 카드를 고르지 않는 목록(RoutineCardList)으로 보기만 한다 (사용자 결정 12-11, 정해야할것 대표-16)
// 카드 값은 루틴 API 응답(RoutineResource) 모양이다: title, body_part, routine_exercises_count(운동 수), target_minutes(목표 시간, 분), routine_exercises[].order, exercise.name(운동 칩)
// 트레이너 목록에만 오는 임시저장(is_draft 1)은 부위, 목표 시간이 비어 있을 수 있어 빈 값은 그리지 않고 '임시저장' 뱃지를 붙인다 (정해야할것 트레이너연동-15)

// PROT / Card (Exercise 9 선택됨, Exercise 19 기본). 테두리가 있어서 안쪽 여백은 출력 대체값(17, 15)이 아니라 변수 이름의 값(16, 14)을 쓴다
// 다크 시안은 그림자(PROT/Dark/Glass/Surface)가 바깥 0 4px 12px 과 카드 위쪽 안의 흰 5% 1px 선이다
const cardClassName = 'flex flex-col items-center gap-[var(--prot-shared-itemspacing-12,12px)] overflow-clip rounded-[var(--prot-shared-cornerradius-18,18px)] border bg-[var(--prot-color-surface-default)] px-[14px] py-[16px] shadow-[0px_1px_2px_0px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[0px_4px_12px_0px_rgba(20,20,20,0.2),inset_0px_1px_0px_0px_rgba(255,255,255,0.05)]';

const selectedBorderClassName = 'border-[var(--prot-color-supporting-ff9fa1)] dark:border-[var(--prot-dark-brand-primary)]';

const defaultBorderClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const cardContentClassName = 'flex w-full flex-col gap-[12px]';

const cardInfoClassName = 'flex w-full flex-col gap-[var(--prot-shared-itemspacing-5,5px)]';

const titleRowClassName = 'flex flex-wrap items-center gap-x-[6px]';

const badgeShapeClassName = `flex h-[24px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-6,6px)] px-[8px] font-bold whitespace-nowrap ${captionClassName}`;

const badgeClassName = `bg-[var(--prot-color-text-primary-alpha-10)] text-[color:var(--prot-color-text-primary)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-primary)] ${badgeShapeClassName}`;

// 임시저장 뱃지는 부위 뱃지와 같은 크기에 회색 점선 테두리로 그려 부위 이름과 구분한다. Figma 에 없는 모습이라 이대로 정했다 (사용자 지시 11-25, 12-01, 확정된 것 트레이너연동-15)
const draftBadgeClassName = `border border-dashed border-[var(--prot-light-text-tertiary)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${badgeShapeClassName}`;

// 운동 칩 줄. Figma 는 가로 스크롤이지만, 카드 폭을 넘는 칩이 카드 끝에서 잘려 보이고 스크롤바가 없어 넘길 수 있는 줄인지 알기 어렵다(PC 마우스 휠로는 넘어가지 않는다). 넘치는 칩을 다음 줄로 보낸다 (사용자 지시 11-23)
// 줄 사이 간격은 칩 사이 간격(4px)과 같게 둔다
const chipRowClassName = 'flex w-full flex-wrap gap-[var(--prot-shared-itemspacing-4,4px)]';

const routineListClassName = 'flex flex-col gap-[12px]';

// 선택된 카드의 시작 버튼 모양. 회원앱은 운동을 시작하는 버튼, 트레이너앱은 링크로 쓴다
export const routineStartButtonClassName = 'flex h-[40px] w-full items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

// routine: 루틴 API 응답 한 건, isSelected: 선택된 카드인지, action: 선택된 카드 아래에 보일 시작 버튼
// onSelect: 카드를 눌렀을 때. 없으면 고르지 않는 카드라 버튼이 아닌 상자로 그린다 (RoutineCardList)
function RoutineCard({routine, isSelected = null, onSelect = null, action = null}) {
    const isSelectable = onSelect !== null;
    const ContentTag = isSelectable ? 'button' : 'div';
    const contentProps = isSelectable ? {type: 'button', onClick: onSelect, ...(isSelected === null ? {'aria-haspopup': 'dialog'} : {'aria-pressed': isSelected}), className: `cursor-pointer text-left ${cardContentClassName}`} : {className: cardContentClassName};

    return (
        <li className={`${cardClassName} ${isSelected ? selectedBorderClassName : defaultBorderClassName}`}>
            <ContentTag {...contentProps}>
                <span className={cardInfoClassName}>
                    {/* 루틴 이름이 길면 줄을 바꾸고, 부위 뱃지는 다음 줄로 내려간다 */}
                    <span className={titleRowClassName}>
                        <span className="min-w-0 font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{routine.title}</span>
                        {/* 부위는 API 값이라 뱃지 폭을 고정하지 않는다. Figma 뱃지는 글자가 8px 안쪽에 있다 */}
                        {routine.body_part !== null && <span className={badgeClassName}>{FormatBodyPart[routine.body_part]}</span>}
                        {routine.is_draft === 1 && <span className={draftBadgeClassName}>임시저장</span>}
                    </span>
                    <span className={`flex flex-wrap items-center gap-x-[8px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>
                        <span className="flex items-center gap-[2.89px]">
                            <ThemeImg className="flex-none" src="/images/user-routine/icon_dumbbell.svg" darkSrc="/images/user-routine/icon_dumbbell_dark.svg" width={11} height={11} alt=""/>
                            {routine.routine_exercises_count}개
                        </span>
                        {routine.target_minutes !== null && (
                            <span className="flex items-center gap-[2.89px]">
                                <ThemeImg className="flex-none" src="/images/user-routine/icon_clock.svg" darkSrc="/images/user-routine/icon_clock_dark.svg" width={11} height={11} alt=""/>
                                {formatHourMinutes(routine.target_minutes)}
                            </span>
                        )}
                    </span>
                </span>

                {/* Figma 수정본 칩은 높이 27px, 테두리 1px 안쪽 여백이 위아래 3.5px, 양옆 9.5px 다. 칩 번호는 루틴 안 운동 순서다 */}
                {/* 운동이 없는 루틴(0개)은 빈 칩 줄 자리가 남지 않게 줄을 그리지 않는다 */}
                {/* 운동 이름은 최대 50자라 한 칩이 카드 폭을 넘을 수 있다. 칩은 카드 폭까지만 늘고 이름은 말줄임한다 */}
                {routine.routine_exercises.length > 0 && (
                    <span className={chipRowClassName}>
                        {routine.routine_exercises.map(routineExercise => (
                            <span key={routineExercise.id} className="flex h-[27px] max-w-full min-w-0 flex-none items-center gap-[4px] rounded-[var(--prot-shared-cornerradius-8,8px)] border border-[var(--prot-color-supporting-f7f7f7)] bg-[var(--prot-color-supporting-f7f7f7)] px-[9.5px] py-[3.5px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
                                <span className={`flex size-[14px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-14,14px)] bg-[var(--prot-color-text-secondary)] font-extrabold text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)] ${captionClassName}`}>{routineExercise.order}</span>
                                <span className={`min-w-0 truncate font-bold ${captionClassName} ${secondaryTextClassName}`}>{routineExercise.exercise.name}</span>
                            </span>
                        ))}
                    </span>
                )}
            </ContentTag>

            {isSelected && action}
        </li>
    );
}

// 로딩 중 카드 자리. Figma 처럼 카드 4장을 그리고, 고르는 목록이면 처음 선택되는 첫 카드에 시작 버튼을 같이 그린다
// 글자 줄은 글자 크기만큼의 상자에 줄 높이와의 차이를 위아래 여백으로 준다 (이름 16/24, 운동 수와 시간 14/20)
const skeletonCardIds = [1, 2, 3, 4];

// 칩 줄이 넘치면 줄을 바꾸므로, 칩 폭을 회원앱 루틴확인 시더 루틴(하체 집중 루틴, 운동 6개)의 실제 칩 폭으로 둬서 그 카드와 같은 자리에서 줄이 바뀌게 한다
// 운동 수가 다른 루틴(트레이너앱 회원 루틴의 첫 임시저장 루틴 등)은 줄 수가 달라 로딩 뒤 카드 높이가 바뀔 수 있다
const skeletonChipWidthClassNames = ['w-[106.78px]', 'w-[117.09px]', 'w-[72.89px]', 'w-[83.27px]', 'w-[104.02px]', 'w-[93.64px]'];

// startLabel: 첫 카드에 그릴 시작 버튼 문구. 없으면(고르지 않는 목록) 첫 카드도 선택 테두리와 버튼 없이 그린다
export function RoutineListSkeleton({startLabel = null}) {
    return (
        <ul aria-busy="true" className={routineListClassName}>
            {skeletonCardIds.map(cardId => {
                const isSelected = startLabel !== null && cardId === skeletonCardIds[0];

                return (
                    <li key={cardId} className={`${cardClassName} ${isSelected ? selectedBorderClassName : defaultBorderClassName}`}>
                        <div className={cardContentClassName}>
                            <div className={cardInfoClassName}>
                                <div className={titleRowClassName}>
                                    <div className="py-[4px]">
                                        <Skeleton className="h-[16px] w-[110px] rounded-[4px]"/>
                                    </div>
                                    <Skeleton className="h-[24px] w-[38px] rounded-[var(--prot-shared-cornerradius-6,6px)]"/>
                                </div>
                                <div className="py-[3px]">
                                    <Skeleton className="h-[14px] w-[96px] rounded-[4px]"/>
                                </div>
                            </div>
                            <div className={chipRowClassName}>
                                {skeletonChipWidthClassNames.map(widthClassName => (
                                    <Skeleton key={widthClassName} className={`h-[27px] flex-none rounded-[var(--prot-shared-cornerradius-8,8px)] ${widthClassName}`}/>
                                ))}
                            </div>
                        </div>

                        {isSelected && <span className={routineStartButtonClassName}>{startLabel}</span>}
                    </li>
                );
            })}
        </ul>
    );
}

// 고를 수 있는 루틴 카드 목록. Figma 처럼 처음에는 첫 카드가 선택되고, 선택된 카드 아래에만 버튼이 보인다
// 회원앱 루틴 확인(루틴 시작), 트레이너앱 회원 루틴(수정하기), 수업 루틴 선택(수업 시작)이 같이 쓴다
// data: 루틴 목록 useInfiniteQuery 결과 (비어 있지 않다), renderAction: 선택된 카드의 루틴을 받아 그 아래 버튼을 돌려준다
export function SelectableRoutineList({data, renderAction}) {
    const [selectedRoutineId, setSelectedRoutineId] = useState(data.pages[0].data[0].id);

    return (
        <ul className={routineListClassName}>
            <InfiniteList data={data} renderer={routine => (
                <RoutineCard
                    key={routine.id}
                    routine={routine}
                    isSelected={routine.id === selectedRoutineId}
                    onSelect={() => setSelectedRoutineId(routine.id)}
                    action={renderAction(routine)}
                />
            )}/>
        </ul>
    );
}

// 고르지 않는 루틴 카드 목록. 카드를 눌러도 동작이 없고 버튼도 없다. 대표 웹 작성된 루틴 패널이 보기만 할 때 쓴다
// data: 루틴 목록 useInfiniteQuery 결과 (비어 있지 않다)
export function RoutineCardList({data, onSelect = null}) {
    return (
        <ul className={routineListClassName}>
            <InfiniteList data={data} renderer={routine => <RoutineCard key={routine.id} routine={routine} onSelect={onSelect && (() => onSelect(routine))}/>}/>
        </ul>
    );
}
