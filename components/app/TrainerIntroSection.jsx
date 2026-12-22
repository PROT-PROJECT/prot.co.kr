import EmptyNotice from "@/components/app/EmptyNotice";
import TrainerIntro, {TrainerIntroSkeleton} from "@/components/app/TrainerIntro";
import TrainerQuote, {TrainerQuoteSkeleton} from "@/components/app/TrainerQuote";

// 트레이너 프로필의 소개 묶음 (소개 제목, 3줄 소개와 더보기, 트레이너 한마디)
// 회원앱 트레이너 프로필(1:7709)과 트레이너앱 내 프로필(1:8497)이 같이 쓴다
// 소개를 적지 않았으면 안내 한 줄을 두고, 한마디를 적지 않았으면 한마디를 그리지 않는다
// Figma 문구 "더보기 " 끝 공백은 글자 폭에 들어가지 않아서 지웠다 (Figma 글자 폭 37px)

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const sectionTitleClassName = `pt-[10.01px] pr-[20px] pl-[10px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`;

const introTextClassName = `mt-[4px] px-[4px] pt-[4px] font-normal ${bodySmallClassName}`;

// introduction: 소개, oneLineIntroduction: 한마디 (둘 다 적지 않았으면 null), className: 위 간격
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

// 받기 전 자리. 제목은 그대로 두고 소개(3줄과 더보기)와 한마디를 같은 크기의 상자로 그린다
export function TrainerIntroSectionSkeleton({className}) {
    return (
        <section className={className}>
            <h2 className={sectionTitleClassName}>소개</h2>
            <TrainerIntroSkeleton textClassName={introTextClassName}/>
            <TrainerQuoteSkeleton className="mt-[4px]"/>
        </section>
    );
}
