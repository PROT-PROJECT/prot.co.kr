import Skeleton from "@/components/app/Skeleton";
import ThemeImg from "@/components/ThemeImg";
import {bodySmallClassName, captionClassName} from "@/components/owner/ownerClassNames";
import {FormatBodyPart} from "@/enums/types";
import {formatReceivedTime} from "@/lib/util/utils";

// 대시보드 방금 작성된 수업 일지 카드의 행 (Figma PROT / Card Kind=Exercise 111). 대시보드 카드(DashboardJournalCard)와 수업 일지 전체 패널(LessonJournalListPanel)이 같이 쓴다
// 운동 부위 칩은 Figma 가 80.11px 고정 폭으로 그렸는데 글자가 API 값이라 글자 폭을 따르게 한다. 오른쪽 여백은 Figma 칩 4개 중 2개가 쓰는 1.11px 이면 글자 끝이 칩 끝에 붙어 보여서 왼쪽과 같은 8px 로 둔다 (사용자 지시 11-30)
// 작성 시간은 Figma 처럼 행 오른쪽 46.74px 칸 왼쪽에 맞춘다. 칸은 Figma 폭(46.74px)을 최소로 두고 '23시간 전' 처럼 더 긴 글자면 늘어난다
// 값 (03 화면별 API 97)
//   칩은 일지 부위와 첫 운동 이름을 '하체 · 스쿼트' 처럼 가운뎃점으로 잇고, 둘 중 없는 값은 뺀다. 둘 다 없으면 칩을 그리지 않는다
//   '김민수 트레이너 → 박서연 회원' 은 수업 트레이너와 회원 이름, 시간은 작성한 때('12분 전', '어제'), 아래 줄은 오늘 총평이다
//   이름 줄은 Figma 수정본 대로 이름 SemiBold 와 '트레이너', '회원' Regular 사이를 2px, 화살표 아이콘(14px) 양옆을 6px 로 둔다 (12-10 대조)
// 행을 누르면 그 수업의 수업일지 패널을 연다. Figma 에 연결이 없어 정한 기본안이다 (사용자 지시 12-10, 정해야할것 대표-15)

const journalRowClassName = 'flex h-[69.42px] w-full flex-col rounded-[var(--prot-shared-cornerradius-12,12px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] pt-[11.67px] pl-[13.66px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

// 행 목록 (행 사이 간격)
export const journalRowListClassName = 'flex flex-col gap-[10px]';

// 칩 글자 '하체 · 스쿼트'. 부위를 고르지 않았거나 운동 기록이 없으면 그 값을 뺀다
const getJournalChipLabel = (journal) => [
    journal.body_part === null ? null : FormatBodyPart[journal.body_part],
    journal.exercises.length === 0 ? null : journal.exercises[0].exercise.name,
].filter(label => label !== null).join(' · ');

// 수업 일지 행
// journal: 대시보드 수업 일지 응답 행 (lesson.trainer, lesson.center_user, exercises), onSelect(journal): 누를 때
export function JournalRow({journal, onSelect}) {
    const chipLabel = getJournalChipLabel(journal);

    return (
        <li>
            <button type="button" aria-haspopup="dialog" onClick={() => onSelect(journal)} className={`cursor-pointer text-left ${journalRowClassName}`}>
                <span className="flex w-full items-start">
                    {/* 운동 부위가 길면 칩은 행의 절반까지만 늘고 말줄임한다 */}
                    {chipLabel !== '' && (
                        <span className="mr-[8.01px] flex h-[19.33px] max-w-[50%] min-w-0 flex-none items-center rounded-[var(--prot-shared-cornerradius-6,6px)] bg-[var(--prot-color-brand-primary-alpha-4)] px-[8px] dark:bg-[var(--prot-dark-surface-elevated)]">
                            <span className="size-[5px] flex-none rounded-[var(--prot-shared-cornerradius-2-5,2.5px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                            <span className={`mb-[1.32px] ml-[5px] min-w-0 truncate ${captionClassName} font-bold text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}>{chipLabel}</span>
                        </span>
                    )}
                    {/* 트레이너, 회원 이름은 API 값이라 길면 각 이름을 한 줄로 자르고 '트레이너', '회원' 은 남긴다
                        한쪽 이름이 아주 길어도 다른 쪽 묶음이 '트레이너'(48px), '회원'(24px) 글자보다 좁아져 겹치지 않게 묶음마다 최소 폭(글자 + 이름 한 글자 자리)을 둔다 */}
                    <span className={`mt-[-1px] flex min-w-0 flex-1 items-center gap-[6px] pr-[8px] ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                        <span className="flex min-w-[64px] items-center gap-[2px]">
                            <span className="min-w-0 truncate font-semibold">{journal.lesson.trainer.name}</span>
                            <span className="flex-none font-normal">트레이너</span>
                        </span>
                        <ThemeImg className="size-[14px] flex-none" src="/images/owner-dashboard/icon_journal_arrow.svg" darkSrc="/images/owner-dashboard/icon_journal_arrow_dark.svg" width={14} height={14} alt=""/>
                        <span className="flex min-w-[40px] items-center gap-[2px]">
                            <span className="min-w-0 truncate font-semibold">{journal.lesson.center_user.name}</span>
                            <span className="flex-none font-normal">회원</span>
                        </span>
                    </span>
                    <span className={`min-w-[46.74px] flex-none ${captionClassName} font-normal whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{formatReceivedTime(journal.written_at)}</span>
                </span>
                {/* 오늘 총평은 트레이너가 쓴 글이라 길면 한 줄로 자른다. 비어 있을 수 있다 */}
                <span className={`mt-[5px] block w-full truncate pr-[13.66px] ${bodySmallClassName} font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{journal.review}</span>
            </button>
        </li>
    );
}

// 받기 전 행 자리. 칩, 이름 줄, 총평 줄을 막대로 그린다
export function JournalRowSkeleton() {
    return (
        <li className={journalRowClassName}>
            <div className="flex items-start gap-[8px]">
                <Skeleton className="h-[19.33px] w-[80px] rounded-[var(--prot-shared-cornerradius-6,6px)]"/>
                <Skeleton className="mt-[2px] h-[14px] w-[110px] rounded-[4px]"/>
            </div>
            <Skeleton className="mt-[8px] h-[14px] w-[70%] rounded-[4px]"/>
        </li>
    );
}
