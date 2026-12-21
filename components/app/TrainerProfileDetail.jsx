'use client';

import EmptyNotice from "@/components/app/EmptyNotice";
import TrainerIntroSection, {TrainerIntroSectionSkeleton} from "@/components/app/TrainerIntroSection";
import TrainerNameSatisfaction, {TrainerNameSatisfactionSkeleton} from "@/components/app/TrainerNameSatisfaction";
import TrainerTopKeywords, {TrainerTopKeywordsSkeleton} from "@/components/app/TrainerTopKeywords";
import {TrainerDetailPhotoCard, TrainerPhotoCardSkeleton} from "@/components/app/TrainerPhotoCard";
import {TrainerCredentialSectionSkeleton, TrainerDetailCredentialSection} from "@/components/app/TrainerCredentialSection";

const SKELETON_CREDENTIAL_COUNT = 4;

export default function TrainerProfileDetail({trainer, isShown}) {
    const hasCredentials = trainer.trainer_profile.certificates.length > 0 || trainer.centers.length > 0;

    return (
        <>
            <TrainerDetailPhotoCard trainer={trainer} isShown={isShown}/>
            <TrainerNameSatisfaction name={trainer.name} satisfiedUserCount={trainer.satisfied_user_count} className="mt-[12px]"/>
            <TrainerTopKeywords topKeywords={trainer.top_keywords} className="mt-[10px]"/>

            <TrainerIntroSection introduction={trainer.trainer_profile.introduction} oneLineIntroduction={trainer.trainer_profile.one_line_introduction} className="mt-[12px]"/>

            {hasCredentials ? (
                <TrainerDetailCredentialSection trainer={trainer} className="mt-[24px]"/>
            ) : (
                <EmptyNotice className="mt-[24px] px-[10px]">아직 등록한 자격증과 경력이 없어요</EmptyNotice>
            )}
        </>
    );
}

export function TrainerProfileDetailSkeleton() {
    return (
        <div aria-busy="true">
            <TrainerPhotoCardSkeleton/>
            <TrainerNameSatisfactionSkeleton className="mt-[12px]"/>
            <TrainerTopKeywordsSkeleton className="mt-[10px]"/>
            <TrainerIntroSectionSkeleton className="mt-[12px]"/>
            <TrainerCredentialSectionSkeleton rowCount={SKELETON_CREDENTIAL_COUNT} className="mt-[24px]"/>
        </div>
    );
}
