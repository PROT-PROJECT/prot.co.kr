import Link from "next/link";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import {FormatTrainerSpecialty} from "@/enums/types";
import {formatCareerYears, formatNumber, formatRelativeDayTime, getGivenNameInitial} from "@/lib/util/utils";

const cardClassName = 'flex min-h-[138px] cursor-pointer items-center gap-[12px] rounded-[var(--prot-shared-cornerradius-16,16px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[13.66px] pl-[13.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const thumbnailClassName = 'flex h-[80px] w-[64px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-14,14px)]';

const textColumnClassName = 'flex min-w-0 flex-1 flex-col self-stretch pt-[16px] pb-[12px]';

const nameRowClassName = 'flex h-[24px] items-center gap-[8px]';

const specialtyChipClassName = 'flex-none rounded-[var(--prot-shared-cornerradius-100,100px)] border border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[8px] py-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[16px] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-border-default)] dark:bg-transparent dark:text-[color:var(--prot-dark-text-secondary)]';

const nameClassName = 'min-w-0 flex-1 truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const slotRowClassName = 'mt-auto pt-[8px]';

function SatisfiedUserCount({count}) {
    return (
        <span className={`flex flex-none items-center gap-[var(--prot-shared-itemspacing-4,4px)] whitespace-nowrap ${secondaryTextClassName}`}>
            <Img className="flex-none" src="/images/user-trainers/icon_favorite.svg" width={14} height={14} alt="만족한 회원"/>
            <span className={`min-w-[24px] ${captionClassName} font-semibold`}>{formatNumber(count)}</span>
        </span>
    );
}

const slotClassName = 'flex-none rounded-[var(--prot-shared-cornerradius-4,4px)] px-[var(--prot-shared-paddingleft-8,8px)] py-[var(--prot-shared-paddingtop-4,4px)] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const slotListClassName = 'flex h-[26px] flex-wrap gap-[var(--prot-shared-itemspacing-6,6px)] overflow-hidden';

const firstSlotClassName = 'bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const otherSlotClassName = 'bg-[var(--prot-color-brand-primary-alpha-4)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const SLOT_COUNT = 3;

function TrainerSlots({slots}) {
    if (slots.length === 0) {
        return (
            <span className="flex min-h-[26px] items-center gap-[4px] font-medium text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                <svg className="flex-none" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <rect x="1.75" y="2.75" width="10.5" height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M1.75 5.75h10.5M4.5 1.5v2.5M9.5 1.5v2.5M5.5 7.75l3 3M8.5 7.75l-3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                </svg>
                7일 안에 예약 가능한 시간이 없어요
            </span>
        );
    }

    return (
        <span className={slotListClassName}>
            {slots.map((slot, index) => (
                <span key={slot} className={`${slotClassName} ${index === 0 ? firstSlotClassName : otherSlotClassName}`}>{formatRelativeDayTime(slot)}</span>
            ))}
        </span>
    );
}

function TrainerSpecialtyChips({specialties}) {
    return (
        <span className="mt-[6px] flex flex-wrap gap-[4px]">
            {specialties.map(specialty => (
                <span key={specialty} className={specialtyChipClassName}>{FormatTrainerSpecialty[specialty]}</span>
            ))}
        </span>
    );
}

export default function TrainerCard({trainer}) {
    const careerYears = trainer.trainer_profile.career_years;
    const specialties = trainer.trainer_profile.specialties;

    return (
        <Link href={`/trainers/${trainer.id}`} className={cardClassName}>
            {trainer.img ? (
                <span className={`${thumbnailClassName} overflow-hidden bg-[var(--prot-color-supporting-e5e5e5)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
                    <span className="relative h-[93.919px] w-[64px] flex-none">
                        <Img className="absolute inset-0 size-full object-cover" src={trainer.img.url} alt=""/>
                    </span>
                </span>
            ) : (
                <span className={`${thumbnailClassName} bg-[var(--prot-color-surface-canvas)] px-[0.5px] py-[8px] dark:bg-[var(--prot-dark-background-secondary)]`}>
                    <span className="text-center font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{getGivenNameInitial(trainer.name)}</span>
                </span>
            )}
            <span className={textColumnClassName}>
                <span className={nameRowClassName}>
                    <span className={nameClassName}>{trainer.name}</span>
                    <SatisfiedUserCount count={trainer.satisfied_user_count}/>
                </span>
                {careerYears !== null && <span className={`mt-[6px] truncate ${captionClassName} ${secondaryTextClassName}`}>{formatCareerYears(careerYears)}</span>}
                {specialties !== null && specialties.length > 0 && <TrainerSpecialtyChips specialties={specialties}/>}
                <span className={slotRowClassName}>
                    <TrainerSlots slots={trainer.next_slots}/>
                </span>
            </span>
        </Link>
    );
}

export function TrainerCardSkeleton() {
    return (
        <div className={cardClassName}>
            <Skeleton className={thumbnailClassName}/>
            <div className={textColumnClassName}>
                <div className={nameRowClassName}>
                    <Skeleton className="h-[16px] w-[64px] rounded-[4px]"/>
                    <Skeleton className="ml-auto h-[14px] w-[42px] rounded-[4px]"/>
                </div>
                <div className="mt-[6px] flex h-[18px] items-center">
                    <Skeleton className="h-[12px] w-[40px] rounded-[4px]"/>
                </div>
                <Skeleton className="mt-[6px] h-[20px] w-[48px] rounded-[var(--prot-shared-cornerradius-100,100px)]"/>
                <div className={slotRowClassName}>
                    <div className={slotListClassName}>
                        {Array.from({length: SLOT_COUNT}, (_, index) => (
                            <Skeleton key={index} className="h-[26px] w-[66px] rounded-[var(--prot-shared-cornerradius-4,4px)]"/>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
