'use client';

import EmptyNotice from "@/components/app/EmptyNotice";
import TrainerIntroSection, {TrainerIntroSectionSkeleton} from "@/components/app/TrainerIntroSection";
import TrainerNameSatisfaction, {TrainerNameSatisfactionSkeleton} from "@/components/app/TrainerNameSatisfaction";
import TrainerQuote from "@/components/app/TrainerQuote";
import TrainerTopKeywords from "@/components/app/TrainerTopKeywords";
import {TrainerDetailPhotoCard, TrainerPhotoCardSkeleton} from "@/components/app/TrainerPhotoCard";
import {TrainerCredentialSectionSkeleton, TrainerDetailCredentialSection} from "@/components/app/TrainerCredentialSection";

const SKELETON_CREDENTIAL_COUNT = 4;

export default function TrainerProfileDetail({trainer, isShown, isTrainer = false}) {
    const hasCredentials = trainer.trainer_profile.certificates.length > 0 || trainer.centers.length > 0;

    return (
        <>
            <TrainerDetailPhotoCard trainer={trainer} isShown={isShown} likeCount={isTrainer ? 0 : trainer.satisfied_user_count}/>
            {isTrainer ? (
                <>
                    {trainer.trainer_profile.one_line_introduction && (
                        <TrainerQuote text={trainer.trainer_profile.one_line_introduction} className="mt-[12px] text-center"/>
                    )}
                    <TrainerNameSatisfaction name={trainer.name} satisfiedUserCount={trainer.satisfied_user_count} className="mt-[4px]"/>
                </>
            ) : (
                <div className="mt-[12px] flex flex-col items-center gap-[3px] text-center wrap-anywhere">
                    <h2 className="font-bold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{`${trainer.name} 트레이너`}</h2>
                    {trainer.trainer_profile.one_line_introduction && (
                        <p className="select-text font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{`“${trainer.trainer_profile.one_line_introduction}”`}</p>
                    )}
                </div>
            )}

            <TrainerIntroSection introduction={trainer.trainer_profile.introduction} oneLineIntroduction={null} className="mt-[20px]"/>

            {hasCredentials ? (
                <TrainerDetailCredentialSection trainer={trainer} className="mt-[24px]"/>
            ) : (
                <EmptyNotice className="mt-[24px] px-[10px]">아직 등록한 자격증과 경력이 없어요</EmptyNotice>
            )}

            <TrainerTopKeywords topKeywords={trainer.top_keywords} className="mt-[24px]"/>
        </>
    );
}

// 프로필을 받기 전 자리. 화면 제목은 그대로 두고 사진 카드, 이름 묶음, 소개(3줄과 더보기), 한마디, 자격증과 경력 행을 같은 크기의 상자로 그린다
// 데이터에 따라 있고 없는 칸과 줄 수는 Figma 예시 모양(프로필확인_회원 1:7709, 김민수)으로 그린다
export function TrainerProfileDetailSkeleton() {
    return (
        <div aria-busy="true">
            <TrainerPhotoCardSkeleton/>
            <TrainerNameSatisfactionSkeleton className="mt-[12px]"/>
            <TrainerIntroSectionSkeleton className="mt-[20px]"/>
            <TrainerCredentialSectionSkeleton rowCount={SKELETON_CREDENTIAL_COUNT} className="mt-[24px]"/>
        </div>
    );
}
