import Skeleton from "@/components/app/Skeleton";
import ThemeImg from "@/components/ThemeImg";
import {bodySmallClassName, captionClassName} from "@/components/owner/ownerClassNames";
import {FormatBodyPart} from "@/enums/types";
import {formatReceivedTime} from "@/lib/util/utils";

const journalRowClassName = 'flex h-[69.42px] w-full flex-col rounded-[var(--prot-shared-cornerradius-12,12px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] pt-[11.67px] pl-[13.66px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

export const journalRowListClassName = 'flex flex-col gap-[10px]';

const getJournalChipLabel = (journal) => [
    journal.body_part === null ? null : FormatBodyPart[journal.body_part],
    journal.exercises.length === 0 ? null : journal.exercises[0].exercise.name,
].filter(label => label !== null).join(', ');

export function JournalRow({journal, onSelect}) {
    const chipLabel = getJournalChipLabel(journal);

    return (
        <li>
            <button type="button" aria-haspopup="dialog" onClick={() => onSelect(journal)} className={`cursor-pointer text-left ${journalRowClassName}`}>
                <span className="flex w-full items-start">
                    {chipLabel !== '' && (
                        <span className="mr-[8.01px] flex h-[19.33px] max-w-[50%] min-w-0 flex-none items-center rounded-[var(--prot-shared-cornerradius-6,6px)] bg-[var(--prot-color-brand-primary-alpha-4)] px-[8px] dark:bg-[var(--prot-dark-surface-elevated)]">
                            <span className="size-[5px] flex-none rounded-[var(--prot-shared-cornerradius-2-5,2.5px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                            <span className={`mb-[1.32px] ml-[5px] min-w-0 truncate ${captionClassName} font-bold text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}>{chipLabel}</span>
                        </span>
                    )}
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
                <span className={`mt-[5px] block w-full truncate pr-[13.66px] ${bodySmallClassName} font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{journal.review}</span>
            </button>
        </li>
    );
}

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
