import Link from "next/link";
import Skeleton from "@/components/app/Skeleton";

// 이니셜 원, 이름과 설명 두 줄, 오른쪽 링크 뱃지가 있는 72px 카드
// 상담신청_회원(1:6850)의 헬스장 카드(PROT / Card, Gym details 46)와 예약(일정)_회원(1:8162)의 트레이너 카드(Schedule 48)가 같은 짜임이라 하나로 그린다
// 두 Figma 카드는 이름 글자 상자 높이와 뱃지 모양만 달라서 variant 로 나눈다
// 이름과 설명은 API 값이라 길면 한 줄로 말줄임한다. 다크 시안은 카드 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있다
// 뱃지는 href 가 있으면 그 화면으로 가는 링크, 없으면 onLinkClick 을 부르는 버튼이다 (상담신청 헬스장 카드는 센터 자세히보기 시트를 연다)

const variants = {
    // 상담신청 헬스장 카드. 이름 글자 상자가 24px 이고, 뱃지는 글자에 여백만 둔 span 이다
    gym: {
        nameClassName: 'leading-[var(--prot-body-lineheight)]',
        nameSkeletonClassName: 'py-[4px]',
        linkClassName: 'rounded-[var(--prot-shared-cornerradius-4,4px)] px-[var(--prot-shared-paddingleft-10,10px)] py-[var(--prot-shared-paddingtop-4,4px)]',
    },
    // 예약 일정 트레이너 카드. 이름 글자 상자가 20px 이고, 뱃지는 높이 30px PROT / Badge (Kind=Tint, 다크 Kind=Neutral) 다. Figma 수정본은 71x30 이다
    trainer: {
        nameClassName: 'leading-[20px]',
        nameSkeletonClassName: 'py-[2px]',
        linkClassName: 'flex h-[30px] w-[71px] items-center justify-center rounded-[6px] px-[8px] py-[6px]',
    },
};

const cardClassName = 'flex h-[72px] items-center gap-[8px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[14px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const textColumnClassName = 'flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-3,3px)]';

const linkBadgeClassName = 'flex-none bg-[var(--prot-color-brand-primary-alpha-4)] text-center font-extrabold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// initial: 원 안 글자, name: 이름, description: 이름 아래 글자, href: 뱃지 링크, linkLabel: 뱃지 글자, variant: gym | trainer, className: 카드 바깥 여백
// onLinkClick: href 가 없을 때 뱃지를 누르면 부를 함수, linkProps: 그 버튼에 넘길 속성 (aria-haspopup 등)
export default function InitialLinkCard({initial, name, description, href, linkLabel, variant, className, onLinkClick, linkProps}) {
    const variantStyle = variants[variant];

    return (
        <div className={`${cardClassName} ${className}`}>
            <div className="flex min-w-0 flex-1 items-center gap-[var(--prot-shared-itemspacing-12,12px)]">
                <span className="flex size-[44px] flex-none items-center justify-center rounded-[22px] bg-[var(--prot-color-brand-primary)] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]">{initial}</span>
                <div className={textColumnClassName}>
                    <span className={`truncate font-bold text-[length:var(--prot-body-fontsize)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${variantStyle.nameClassName}`}>{name}</span>
                    <span className="truncate font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{description}</span>
                </div>
            </div>
            {href ? (
                <Link href={href} className={`relative cursor-pointer touch-target ${linkBadgeClassName} ${variantStyle.linkClassName}`}>{linkLabel}</Link>
            ) : (
                <button type="button" onClick={onLinkClick} {...linkProps} className={`relative cursor-pointer touch-target ${linkBadgeClassName} ${variantStyle.linkClassName}`}>{linkLabel}</button>
            )}
        </div>
    );
}

// 이름, 설명을 받기 전 자리. 이니셜 원과 두 글자 줄을 같은 크기의 상자로 그리고, 뱃지 글자는 고정 문구라 그대로 둔다
export function InitialLinkCardSkeleton({linkLabel, variant, className}) {
    const variantStyle = variants[variant];

    return (
        <div aria-busy="true" className={`${cardClassName} ${className}`}>
            <div className="flex min-w-0 flex-1 items-center gap-[var(--prot-shared-itemspacing-12,12px)]">
                <Skeleton className="size-[44px] flex-none rounded-[22px]"/>
                <div className={textColumnClassName}>
                    <div className={variantStyle.nameSkeletonClassName}>
                        <Skeleton className="h-[16px] w-[110px] rounded-[4px]"/>
                    </div>
                    <div className="py-[3px]">
                        <Skeleton className="h-[14px] w-[160px] max-w-full rounded-[4px]"/>
                    </div>
                </div>
            </div>
            <span className={`${linkBadgeClassName} ${variantStyle.linkClassName}`}>{linkLabel}</span>
        </div>
    );
}
