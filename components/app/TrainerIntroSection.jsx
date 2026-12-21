import EmptyNotice from "@/components/app/EmptyNotice";
import TrainerIntro, {TrainerIntroSkeleton} from "@/components/app/TrainerIntro";
import TrainerQuote, {TrainerQuoteSkeleton} from "@/components/app/TrainerQuote";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const sectionTitleClassName = `pt-[10.01px] pr-[20px] pl-[10px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`;

const introTextClassName = `mt-[4px] px-[4px] pt-[4px] font-normal ${bodySmallClassName}`;

export default function TrainerIntroSection({introduction, oneLineIntroduction, className}) {
    return (
        <section className={className}>
            <h2 className={sectionTitleClassName}>소개</h2>
            {introduction ? (
                <TrainerIntro
                    text={introduction}
                    textClassName={`${introTextClassName} wrap-anywhere ${primaryTextClassName}`}
                    moreClassName={`font-bold whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)] ${bodySmallClassName}`}
                />
            ) : (
                <EmptyNotice className="mt-[4px] px-[4px] pt-[4px]">아직 소개가 없어요</EmptyNotice>
            )}
            {oneLineIntroduction && <TrainerQuote text={oneLineIntroduction} className="mt-[4px]"/>}
        </section>
    );
}

export function TrainerIntroSectionSkeleton({className}) {
    return (
        <section className={className}>
            <h2 className={sectionTitleClassName}>소개</h2>
            <TrainerIntroSkeleton textClassName={introTextClassName}/>
            <TrainerQuoteSkeleton className="mt-[4px]"/>
        </section>
    );
}
