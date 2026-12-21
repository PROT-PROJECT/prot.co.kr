import ThemeImg from "@/components/ThemeImg";

const moreDotClassNames = ['left-[14.59%]', 'left-[43.75%]', 'left-[72.91%]'];

export default function MoreDots() {
    return moreDotClassNames.map(dotClassName => (
        <ThemeImg key={dotClassName} className={`absolute top-[43.75%] ${dotClassName}`} src="/images/app-reviews/icon_more_dot.svg" darkSrc="/images/app-reviews/icon_more_dot_dark.svg" width={2} height={2} alt=""/>
    ));
}

const reviewMenuBoxClassName = 'relative ml-auto size-[16px] flex-none before:absolute before:-inset-[14px]';

export function ReviewMenuButton({onClick, className = ''}) {
    return (
        <button type="button" onClick={onClick} aria-label="리뷰 메뉴" aria-haspopup="dialog" className={`${reviewMenuBoxClassName} cursor-pointer ${className}`}>
            <MoreDots/>
        </button>
    );
}

export function ReviewMenuPlaceholder({className = ''}) {
    return (
        <span className={`${reviewMenuBoxClassName} ${className}`}>
            <MoreDots/>
        </span>
    );
}
