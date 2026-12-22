import BackButton from "@/components/app/BackButton";
import Skeleton from "@/components/app/Skeleton";
import {NoticeType} from "@/enums/types";

// 소식 게시글 상세 화면. 회원앱 게시글화면_회원(1:4954, 다크 31:25218)과 트레이너앱 게시글화면_트레이너(1:9275, 다크 31:30889)는 좌표, 색이 같은 시안이라 같이 쓴다
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// Figma 뒤로가기 아이콘은 24px 이지만 BackButton 이 22px 이라 아이콘 가운데를 Figma 자리에 맞춘다
// 두 앱의 게시글(components/app/NewsNoticePost)은 NewsPostLayout 안에 공지 API 로 받은 글을 NewsPostHeading 과 본문으로 그린다

// 분류 뱃지 글자와 색. 이벤트 모습은 Figma 에 없어서 공지 뱃지와 같은 색으로 글자만 바꿔 그린다 (사용자 지시 11-26)
// 대표 웹 미리보기 패널(NoticePreviewPanel)도 같은 값을 써서 쓴 글이 회원 앱과 같게 보인다
export const postBadgeLabels = {
    [NoticeType.NOTICE]: '공지',
    [NoticeType.EVENT]: '이벤트',
};

export const postBadgeColorClassName = 'bg-[var(--prot-color-surface-brand-subtle)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const badgeClassName = `flex-none rounded-[11.045px] px-[7.235px] py-[1.472px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${postBadgeColorClassName}`;

const badgeRowClassName = 'mt-[17.87px] flex items-start gap-[7.99px]';

// 본문 문단 글자 (Figma 문단 모양)
export const newsPostBodyClassName = 'font-normal text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 공지 본문(에디터 HTML 을 EditorContent 로 그린 것)의 문단 모양. 두 앱 게시글(NewsNoticePost)과 대표 웹 미리보기(NoticePreviewPanel)가 같이 쓰고, quill.css 를 같이 불러와야 한다
// 문단 사이는 Figma 첫 간격(20px)으로 두고, 에디터 스타일의 바깥 여백과 줄 높이는 Figma 문단 모양으로 바꾼다
//   줄 높이는 본문(16px, 줄 높이 24px)의 배수 1.5 로 준다. 길이(24px)로 주면 글자 크기를 크게, 아주 크게로 바꾼 글자에도 24px 이 그대로 내려가 줄이 겹친다 (에디터도 같다, input-editor.css)
//   Tailwind v4 는 유틸리티를 @layer utilities 안에 만들고 quill.css 는 레이어 밖이라, 보통 선언으로는 선택자가 더 구체적이어도 quill.css 가 이긴다
//   그래서 quill.css 와 겹치는 덮어쓰기는 중요 표시(끝의 !, !important)로 둔다. 중요 선언은 레이어와 상관없이 보통 선언을 이긴다 (quill.css 에는 중요 선언이 없다)
//   문단 사이 간격은 문단(p)과 제목(h1, h2), 목록 모두에 준다. EditorContent 는 본문을 .editor-wrap 안에 그린다
// 붙여 넣거나 HTML 편집으로 넣은 제목과 링크 모양: Figma 에 없어 H1 은 Title(20px), H2 는 Title small(18px) 크기의 Bold 로, 링크는 밑줄로 정했다. 글자 색은 둘러싼 글을 따른다
//   기본 스타일 초기화(preflight)가 제목 크기, 굵기와 링크 밑줄을 지워서 다시 준다
// 인용은 에디터(InputEditor 의 snow 테마)와 같은 왼쪽 회색 선과 들여쓰기로 그린다. 위아래 여백은 다른 문단처럼 문단 사이 간격만 둔다
//   quill.css 의 .ql-editor blockquote 가 여백을 0 으로 지워서 들여쓰기도 중요 표시로 둔다
// 대표 웹 미리보기는 InputEditor 가 불러온 snow 테마(.ql-snow .ql-editor h1 은 2em, .ql-snow a 는 파란 글자, 인용 위아래 5px, 인라인 코드의 옅은 회색 바탕)가 같이 걸려서,
//   두 앱 게시글과 같게 보이도록 겹치는 제목 크기, 링크 색, 인용 여백, 인라인 코드 바탕은 중요 표시로 둔다 (코드 바탕은 다크 모드에서 글자가 묻혀 보이지 않았다)
export const noticeBodyClassName = '[&_.ql-editor]:p-0! [&_.ql-editor]:leading-[1.5]! [&_.editor-wrap>*+*]:mt-[20px]! [&_h1]:font-bold [&_h1]:text-[length:var(--prot-title-fontsize)]! [&_h1]:leading-[var(--prot-title-lineheight)] [&_h2]:font-bold [&_h2]:text-[length:var(--prot-titlesmall-fontsize)]! [&_h2]:leading-[var(--prot-titlesmall-lineheight)] [&_a]:text-inherit! [&_a]:underline [&_blockquote]:my-0! [&_blockquote]:border-l-4 [&_blockquote]:border-[#ccc] [&_blockquote]:pl-[16px]! [&_code]:bg-transparent!';

// 머리줄과 본문 자리. children 에 제목 줄(NewsPostHeading), 사진, 본문을 넣는다
// fallbackHref: 돌아갈 기록이 없을 때 갈 소식 화면
export function NewsPostLayout({fallbackHref, children}) {
    return (
        <div>
            {/* Figma 제목은 두 앱 모두 이 화면만 가운데보다 99px 오른쪽에 있어서 다른 화면 제목처럼 가운데에 둔다 (퍼블리싱 결정.md). 뒤로가기 아이콘 가운데는 (30, 26) 이다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref={fallbackHref} className="mt-[2.87px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">헬스장 소식</h1>
            </header>

            <main className="pr-[19.99px] pl-[20.01px]">
                {children}
            </main>
        </div>
    );
}

// 분류 뱃지와 게시일 줄, 제목. type: 공지 종류(NoticeType), date: 게시일 글자 (2026.05.01)
export function NewsPostHeading({type, date, title}) {
    return (
        <>
            <div className={badgeRowClassName}>
                <span className={badgeClassName}>{postBadgeLabels[type]}</span>
                <span className="mt-[0.04px] font-normal whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{date}</span>
            </div>

            {/* 게시글 제목은 길면 줄바꿈된다 */}
            <h2 className="mt-[10.144px] font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{title}</h2>
        </>
    );
}

// 글을 받기 전 제목 줄 자리. 뱃지(공지 뱃지 크기 35.23px, 모바일 폭에서 잰 값), 게시일(14px, 줄 20px), 제목 한 줄(24px, 줄 32px)을 같은 크기의 상자로 그린다
export function NewsPostHeadingSkeleton() {
    return (
        <>
            <div className={badgeRowClassName}>
                <Skeleton className="h-[20.944px] w-[35.23px] flex-none rounded-[11.045px]"/>
                <Skeleton className="mt-[3.04px] h-[14px] w-[72px] rounded-[4px]"/>
            </div>
            <div className="mt-[10.144px] py-[4px]">
                <Skeleton className="h-[24px] w-[220px] max-w-full rounded-[4px]"/>
            </div>
        </>
    );
}
