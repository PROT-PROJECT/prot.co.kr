'use client';

import Link from "next/link";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import {secondaryButtonClassName} from "@/components/app/commonClassNames";
import {captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useTrainerProfileQuery from "@/hooks/useTrainerProfileQuery";
import {findCurrentCenterTrainer, formatCareerYears, formatNumber, getNameInitial} from "@/lib/util/utils";

const cardClassName = 'mt-[15px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[17.66px] pr-[17.67px] pb-[17.67px] pl-[17.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const avatarSizeClassName = 'size-[51.996px] flex-none rounded-[32px] dark:size-[64px]';

const profileTextClassName = 'mt-[10.5px] ml-[26.004px] min-w-0 flex-1 dark:ml-[14px]';

const buttonRowClassName = 'mt-[23.5px] grid grid-cols-2 gap-[8.01px] dark:mt-[14px]';

const formatProfileDescription = (profile) => {
    const currentCenter = findCurrentCenterTrainer(profile.centers);
    const careerYears = profile.trainer_profile.career_years;

    return [
        currentCenter ? currentCenter.center.name : null,
        careerYears !== null ? formatCareerYears(careerYears) : null,
        `만족 ${formatNumber(profile.satisfied_user_count)}명`,
    ].filter(Boolean).join(', ');
};

function ProfileButtons() {
    return (
        <div className={buttonRowClassName}>
            <Link href="/trainer/mypage/profile/edit" className={`h-[42px] ${secondaryButtonClassName} ${captionClassName}`}>프로필 편집</Link>
            <Link href="/trainer/mypage/gyms" className={`h-[42px] ${secondaryButtonClassName} ${captionClassName}`}>헬스장 관리</Link>
        </div>
    );
}

function ProfileCardSkeleton() {
    return (
        <section aria-busy="true" className={cardClassName}>
            <div className="flex items-start">
                <Skeleton className={avatarSizeClassName}/>
                <div className={profileTextClassName}>
                    <Skeleton className="my-[4px] h-[18px] w-[110px] rounded-[6px]"/>
                    <Skeleton className="mt-[1px] mb-[3px] h-[14px] w-[190px] max-w-full rounded-[6px]"/>
                </div>
            </div>
            <ProfileButtons/>
        </section>
    );
}

export default function TrainerMypageProfileCard() {
    const {data: profile, isLoading, isError} = useTrainerProfileQuery();

    if (isLoading) return <ProfileCardSkeleton/>;
    if (isError) {
        return (
            <section className={cardClassName}>
                <ProfileButtons/>
            </section>
        );
    }

    return (
        <section className={cardClassName}>
            <Link href="/trainer/mypage/profile" className="flex cursor-pointer items-start">
                {profile.img !== null ? (
                    <span className={`relative overflow-hidden bg-[var(--prot-color-supporting-e5e5e5)] dark:bg-[var(--prot-dark-surface-elevated)] ${avatarSizeClassName}`}>
                        <Img className="absolute inset-0 size-full object-cover" src={profile.img.url} alt=""/>
                    </span>
                ) : (
                    <span className={`flex items-center justify-center bg-[var(--prot-color-brand-primary)] font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] ${avatarSizeClassName}`}>{getNameInitial(profile.name)}</span>
                )}
                <div className={profileTextClassName}>
                    <div className="flex items-center">
                        <p className={`min-w-0 truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{profile.name}</p>
                        <span className="ml-[4.48px] flex h-[19.33px] flex-none items-center rounded-[var(--prot-shared-cornerradius-6,6px)] bg-[var(--prot-color-brand-primary)] px-[5.615px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]">트레이너</span>
                    </div>
                    <p className={`-mt-[2px] font-normal wrap-anywhere text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>{formatProfileDescription(profile)}</p>
                </div>
            </Link>

            <ProfileButtons/>
        </section>
    );
}
