import Skeleton from "@/components/app/Skeleton";

// 수업일지의 오늘 총평 카드. Figma PROT / Card / Patterns (Kind=Exercise 47, State=Selected)
// 회원앱 수업일지확인(1:6274)과 트레이너앱 수업일지 확인(1:12048)이 같은 카드를 쓴다
// Figma 총평 글 상자는 258px 폭이라 오른쪽 72px 을 비워 둔다
// Figma 작성자 줄은 '김민수 트레이너 · 5월 12일 작성' 한 줄이지만, 가운뎃점 없이 이름은 왼쪽, 작성일은 줄 오른쪽 끝(카드 오른쪽 아래)에 둔다 (사용자 지시 11-27)

const cardClassName = 'rounded-[15.412px] border-[0.963px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-supporting-fcf5f4)] pt-[14.449px] pb-[15.297px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)]';

const textBoxClassName = 'pr-[72.151px] pl-[17.338px]';

const bylineTextClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bylineRowClassName = 'mt-[19.952px] mr-[17.292px] ml-[17.598px] flex items-start border-t-[0.55px] border-[var(--prot-color-brand-primary-alpha-13)] pt-[14.024px] dark:border-[var(--prot-dark-border-default)]';

// review: {text, trainerInitial, author(작성자 이름), writtenDate(작성일 '5월 12일')}, className: 카드 위치 (위 간격, 좌우 여백)
export default function PtReviewCard({review, className = ''}) {
    return (
        <div className={`${cardClassName} ${className}`}>
            {/* 총평은 트레이너가 쓴 글이라 길게 눌러 선택할 수 있다 (AppFrame 은 글자 선택을 막는다). 여러 줄로 입력받아 입력한 줄바꿈을 살린다 */}
            <p className={`${textBoxClassName} font-normal whitespace-pre-line select-text text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{review.text}</p>
            {/* 작성자 줄. 트레이너 이름은 API 값이라 길면 한 줄로 말줄임하고, 작성일은 줄지 않고 오른쪽 끝에 둔다 */}
            <div className={bylineRowClassName}>
                <span className="flex size-[25.999px] flex-none items-center justify-center rounded-[13.004px] bg-[var(--prot-color-brand-primary)] font-extrabold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]">{review.trainerInitial}</span>
                <span className={`mt-[2.568px] ml-[8.004px] min-w-0 flex-1 truncate font-semibold ${bylineTextClassName}`}>{review.author}</span>
                <span className={`mt-[2.568px] ml-[12px] flex-none font-normal whitespace-nowrap ${bylineTextClassName}`}>{`${review.writtenDate} 작성`}</span>
            </div>
        </div>
    );
}

// 총평을 받기 전 자리. 총평 글은 Figma 예시 줄 수(3줄)만큼, 작성자 줄은 이니셜 원, 이름, 오른쪽 작성일을 상자로 그린다
// 한 줄은 줄 높이 20px 에 14px 막대라, 막대 사이를 6px 띄우고 위아래를 3px 비우면 줄 높이와 같다. 마지막 줄은 짧게 둔다
export function PtReviewCardSkeleton({className = ''}) {
    return (
        <div className={`${cardClassName} ${className}`}>
            <div className={`${textBoxClassName} flex flex-col gap-[6px] py-[3px]`}>
                <Skeleton className="h-[14px] w-full rounded-[4px]"/>
                <Skeleton className="h-[14px] w-full rounded-[4px]"/>
                <Skeleton className="h-[14px] w-[60%] rounded-[4px]"/>
            </div>
            <div className={bylineRowClassName}>
                <Skeleton className="size-[25.999px] flex-none rounded-[13.004px]"/>
                <div className="mt-[2.568px] ml-[8.004px] flex-1 py-[3px]">
                    <Skeleton className="h-[14px] w-[90px] rounded-[4px]"/>
                </div>
                <div className="mt-[2.568px] ml-[12px] flex-none py-[3px]">
                    <Skeleton className="h-[14px] w-[72px] rounded-[4px]"/>
                </div>
            </div>
        </div>
    );
}
