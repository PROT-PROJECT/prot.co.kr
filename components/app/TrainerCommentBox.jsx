import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";

const boxClassName = 'relative rounded-[var(--prot-shared-cornerradius-11-559266090393066,11.559px)] bg-[var(--prot-color-surface-canvas)] pt-[9.002px] pr-[14px] pb-[12px] pl-[35.1px] dark:bg-[var(--prot-dark-background-secondary)]';

function CommentLabel() {
    return (
        <>
            <Img className="absolute top-[12.002px] left-[13.994px]" src="/images/user-pt/icon_comment.svg" width={11.1065} height={15.9992} alt=""/>
            <p className="font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">트레이너 코멘트</p>
        </>
    );
}

export default function TrainerCommentBox({comment, className = ''}) {
    return (
        <div className={`${boxClassName} ${className}`}>
            <CommentLabel/>
            <p className="mt-[4px] font-normal whitespace-pre-line select-text text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{comment}</p>
        </div>
    );
}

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
