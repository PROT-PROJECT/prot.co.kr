import Link from "next/link";
import Skeleton from "@/components/app/Skeleton";
import {NoticeType} from "@/enums/types";

// 공지, 이벤트 게시글 행. Figma PROT / List / Core (Kind=Notice) 인스턴스 (홈 공지사항, 소식 목록)
// 컴포넌트 설명대로 길어지는 제목은 줄바꿈하고 행 높이를 늘린다. 뱃지와 날짜는 첫 줄에 붙어 있다
const noticeBadge = {
    label: '공지',
    className: 'px-[6.805px] bg-[var(--prot-color-brand-primary-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)]',
};

// 글자 양옆 여백은 Figma 이벤트 뱃지 값이다 (공지와 다르다)
const eventBadge = {
    label: '이벤트',
    className: 'px-[5.965px] bg-[var(--prot-color-status-success-alpha-10)] text-[color:var(--prot-color-status-success)] dark:bg-[var(--prot-dark-feedback-successSurface)] dark:text-[color:var(--prot-dark-feedback-success)]',
};

// 뱃지는 공지 종류(NoticeType)로 고른다 (13 프론트 연동 8). 회원앱 홈과 두 앱의 소식은 공지 API 의 type 을 넘긴다
const badges = {
    [NoticeType.NOTICE]: noticeBadge,
    [NoticeType.EVENT]: eventBadge,
};

// 다크 시안은 그림자가 없다
const rowClassName = 'flex items-start gap-x-[10.01px] rounded-[var(--prot-list-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[13.33px] pr-[9.84px] pb-[13.34px] pl-[13.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

// post: {type(NoticeType), title, date}. title 은 글자 대신 검색어를 강조한 요소(KeywordHighlight)여도 된다
// href: 게시글 상세 주소 (없으면 누를 수 없는 행), onClick: 상세로 가기 전에 할 일 (소식 검색은 검색어를 최근 검색에 남긴다)
// isStacked: 소식 전체 탭 시안의 두 줄 행 (뱃지와 게시일 아래 제목)
export default function PostRow({post, href, onClick, isStacked = false}) {
    const badge = badges[post.type];
    const content = (
        <>
            <span className={`mt-[0.33px] flex-none rounded-[var(--prot-list-cornerradius-6,6px)] py-[0.665px] text-center font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${badge.className}`}>{badge.label}</span>
            <p className={`${isStacked ? 'order-last mt-[2px] w-full' : 'min-w-0 flex-1'} font-semibold wrap-anywhere text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{post.title}</p>
            <span className="mt-[0.33px] flex-none font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{post.date}</span>
        </>
    );

    const className = isStacked ? `${rowClassName} flex-wrap justify-between` : rowClassName;

    if (href) {
        return <Link href={href} onClick={onClick} className={`${className} cursor-pointer`}>{content}</Link>;
    }

    return <div className={className}>{content}</div>;
}

// 뱃지 자리 폭. 고정 문구 뱃지라 받기 전에도 글 종류를 알면 실제 뱃지 폭으로 그린다 ('공지' 34.36px, '이벤트' 43.05px, 모바일 폭에서 잰 값)
const badgeSkeletonWidthClassNames = {
    [NoticeType.NOTICE]: 'w-[34.36px]',
    [NoticeType.EVENT]: 'w-[43.05px]',
};

// 게시글 행을 받기 전 자리. 행 틀은 그대로 두고 뱃지, 제목(한 줄), 날짜를 같은 크기의 상자로 그린다
// type: 글 종류(NoticeType). 공지, 이벤트가 섞이는 목록(종류 조건이 비어 있음)은 공지 뱃지 크기로 그린다
export function PostRowSkeleton({type, isStacked = false}) {
    return (
        <div className={isStacked ? `${rowClassName} flex-wrap justify-between` : rowClassName}>
            <Skeleton className={`mt-[0.33px] h-[19.31px] flex-none rounded-[var(--prot-list-cornerradius-6,6px)] ${badgeSkeletonWidthClassNames[type] ?? badgeSkeletonWidthClassNames[NoticeType.NOTICE]}`}/>
            <div className={isStacked ? 'order-last w-full' : 'min-w-0 flex-1'}>
                <Skeleton className="my-[3px] h-[14px] w-[160px] max-w-full rounded-[4px]"/>
            </div>
            <Skeleton className="mt-[3.33px] mb-[3px] h-[12px] w-[40px] flex-none rounded-[4px]"/>
        </div>
    );
}
