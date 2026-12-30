import {PostRowSkeleton} from "@/components/app/PostRow";

// 소식 화면의 공지사항, 이벤트 목록. 제목과 게시글 행
// Figma 소식 전체(1:4875) 의 공지사항(1:4896), 이벤트(1:4914, 1:4924) 와 공지사항(1:5003), 이벤트(1:5110) 탭의 목록
// 행은 게시글 상세(Figma 게시글화면_회원 1:4954, /news/{id})로 간다. Figma 는 첫 공지 행(1:4899, 1:5006)에만 연결을 걸었지만 같은 행이라 모든 행을 링크로 둔다
// 트레이너앱 헬스장 소식(1:9207) 도 첫 공지 행(1:9225)만 게시글화면_트레이너(1:9275, /trainer/news/{id})로 연결돼 있다
// 두 앱의 소식(components/app/NewsNoticeBoard)과 회원앱 홈 공지 2행은 NewsPostSection, NewsPostRows 안에 공지 API 로 받은 글을 행(components/app/NoticeRows)으로 그린다

const rowListClassName = 'flex flex-col gap-[8px]';

// 목록 제목과 그 아래 목록 자리. children 에 행 목록(NewsPostRows), 스켈레톤, 빈 안내를 넣는다
// className: 제목 위 간격
export function NewsPostSection({title, className, children}) {
    return (
        <section className={`px-[20px] ${className}`}>
            <h2 className="pl-[10px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{title}</h2>
            {children}
        </section>
    );
}

// 게시글 행 목록. children 에 li 로 감싼 PostRow 를 넣는다
// listClassName: 제목과 목록 사이 간격 (Figma 공지사항 8px, 이벤트 10px)
export function NewsPostRows({listClassName, children}) {
    return <ul className={`${rowListClassName} ${listClassName}`}>{children}</ul>;
}

// 게시글을 받기 전 자리. rowCount 만큼 행 자리를 그린다. type: 글 종류가 정해진 목록(공지사항, 이벤트 탭, 전체 탭의 이벤트)이면 그 뱃지 크기로 그린다
export function NewsPostRowsSkeleton({rowCount, listClassName, type, isStacked}) {
    return (
        <ul aria-busy="true" className={`${rowListClassName} ${listClassName}`}>
            {Array.from({length: rowCount}, (_, index) => (
                <li key={index}>
                    <PostRowSkeleton type={type} isStacked={isStacked}/>
                </li>
            ))}
        </ul>
    );
}
