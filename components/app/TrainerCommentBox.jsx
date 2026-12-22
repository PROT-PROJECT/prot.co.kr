import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";

// 수업일지 운동 카드 안의 트레이너 코멘트 상자 (Figma Background, 코멘트 아이콘 + 트레이너 코멘트 + 코멘트 글)
// 회원앱 수업일지확인(1:6274, Exercise 23)과 트레이너앱 수업일지 확인(1:12048, Exercise 90)이 같은 상자를 쓴다
// 코멘트 아이콘(되돌림 화살표)은 다크 시안에서도 같은 그림이다

const boxClassName = 'relative rounded-[var(--prot-shared-cornerradius-11-559266090393066,11.559px)] bg-[var(--prot-color-surface-canvas)] pt-[9.002px] pr-[14px] pb-[12px] pl-[35.1px] dark:bg-[var(--prot-dark-background-secondary)]';

function CommentLabel() {
    return (
        <>
            <Img className="absolute top-[12.002px] left-[13.994px]" src="/images/user-pt/icon_comment.svg" width={11.1065} height={15.9992} alt=""/>
            <p className="font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">트레이너 코멘트</p>
        </>
    );
}

// comment: 코멘트 글, className: 상자 위치 (위 간격)
export default function TrainerCommentBox({comment, className = ''}) {
    return (
        <div className={`${boxClassName} ${className}`}>
            <CommentLabel/>
            {/* 코멘트는 길게 눌러 선택할 수 있다 (AppFrame 은 글자 선택을 막는다). 여러 줄로 입력받아 입력한 줄바꿈을 살린다 */}
            <p className="mt-[4px] font-normal whitespace-pre-line select-text text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{comment}</p>
        </div>
    );
}

// 코멘트를 받기 전 자리. 아이콘과 트레이너 코멘트 글자는 그대로 두고 코멘트 글을 Figma 예시 줄 수(2줄)만큼 상자로 그린다
// 한 줄은 줄 높이 20px 에 14px 막대라, 막대 사이를 6px 띄우고 위아래를 3px 비우면 줄 높이와 같다. 마지막 줄은 짧게 둔다
export function TrainerCommentBoxSkeleton({className = ''}) {
    return (
        <div className={`${boxClassName} ${className}`}>
            <CommentLabel/>
            <div className="mt-[4px] flex flex-col gap-[6px] py-[3px]">
                <Skeleton className="h-[14px] w-full rounded-[4px]"/>
                <Skeleton className="h-[14px] w-[60%] rounded-[4px]"/>
            </div>
        </div>
    );
}
