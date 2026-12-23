'use client';

import Link from "next/link";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import {secondaryButtonClassName} from "@/components/app/commonClassNames";
import {captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useTrainerProfileQuery from "@/hooks/useTrainerProfileQuery";
import {findCurrentCenterTrainer, formatCareerYears, formatNumber, getNameInitial} from "@/lib/util/utils";

// 트레이너앱 마이(1:8441) 의 프로필 카드 (16 화면별 API)
// 이름, 사진, 지금 센터, 경력 년차: GET /api/trainer/profile 의 name, img, centers(is_current 1 인 행의 center.name), trainer_profile.career_years
// 만족 N명: 같은 응답의 satisfied_user_count (수업에 만족한 회원 수, 회원 만족도 화면과 같은 수). Figma 수정본(11-27)에서 리뷰 N개가 이것으로 바뀌었다
// 소개 줄은 값이 있는 것만 쉼표로 잇는다. 지금 센터가 없거나 경력을 적지 않았으면 그 칸을 뺀다. Figma 의 가운뎃점은 쉼표로 쓴다 (정해야할것 연동-6)
// 아바타는 대표 사진이 있으면 사진을, 없으면 이름 첫 글자를 그린다 (설계 16 화면별 API. 이니셜은 트레이너앱 규칙, 정해야할것 연동-12. Figma 마이 카드는 사진 없이 '민' 으로 그렸다)

// PROT / Card (Kind=Schedule 103). 다크 시안은 카드 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있고 그림자가 더 진하다
const cardClassName = 'mt-[15px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[17.66px] pr-[17.67px] pb-[17.67px] pl-[17.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

// 아바타는 밝은 시안 51.996px, 다크 시안 64px 로 시안마다 크기가 달라서 이름 줄과의 간격, 아래 버튼 줄과의 간격도 다르다
const avatarSizeClassName = 'size-[51.996px] flex-none rounded-[32px] dark:size-[64px]';

// 이름과 소개 줄 묶음. 오른쪽은 아래 버튼 줄과 같은 선에서 멈춘다
const profileTextClassName = 'mt-[10.5px] ml-[26.004px] min-w-0 flex-1 dark:ml-[14px]';

const buttonRowClassName = 'mt-[23.5px] grid grid-cols-2 gap-[8.01px] dark:mt-[14px]';

// 소개 줄 (지금 센터, 경력 년차, 만족한 회원 수)
const formatProfileDescription = (profile) => {
    const currentCenter = findCurrentCenterTrainer(profile.centers);
    const careerYears = profile.trainer_profile.career_years;

    return [
        currentCenter ? currentCenter.center.name : null,
        careerYears !== null ? formatCareerYears(careerYears) : null,
        `만족 ${formatNumber(profile.satisfied_user_count)}명`,
    ].filter(Boolean).join(' · ');
};

// 프로필 편집, 헬스장 관리 버튼 줄. 데이터와 상관없어 로딩 중에도 그대로 그린다. Figma 수정본은 버튼 글자가 SemiBold 12px 다
function ProfileButtons() {
    return (
        <div className={buttonRowClassName}>
            <Link href="/trainer/mypage/profile/edit" className={`h-[42px] ${secondaryButtonClassName} ${captionClassName}`}>프로필 편집</Link>
            <Link href="/trainer/mypage/gyms" className={`h-[42px] ${secondaryButtonClassName} ${captionClassName}`}>헬스장 관리</Link>
        </div>
    );
}

// 로딩 중 카드. 아바타 원, 이름 줄(18px 글자, 26px 줄), 소개 줄(14px 글자, 20px 줄)을 같은 자리의 회색 상자로 그린다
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
    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다. 그릴 값이 없어 버튼 줄만 남긴다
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
                    // 사진은 API 의 외부 주소라 next/image 대신 img 로 그린다
                    <span className={`relative overflow-hidden bg-[var(--prot-color-supporting-e5e5e5)] dark:bg-[var(--prot-dark-surface-elevated)] ${avatarSizeClassName}`}>
                        <Img className="absolute inset-0 size-full object-cover" src={profile.img.url} alt=""/>
                    </span>
                ) : (
                    <span className={`flex items-center justify-center bg-[var(--prot-color-brand-primary)] font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] ${avatarSizeClassName}`}>{getNameInitial(profile.name)}</span>
                )}
                {/* 이름은 API 값이라 한 줄로 자르고, 센터명이 든 소개 줄은 줄바꿈한다 */}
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
