import ThemeImg from "@/components/ThemeImg";
import {bodySmallClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 목록 카드 도구 줄의 이름 검색 (PROT / Search Kind=Search 5). 회원 관리(1:2556), 트레이너 관리(1:2972), 상담 신청(1:730)이 같이 쓴다
// 검색 화면이 Figma 에 없어 입력칸으로 두고 Enter 로 검색어를 주소에 남긴다 (useQueryForm 의 search)
// 공지·이벤트(Search 4)는 1.433배 크기라 따로 그린다

// label: 입력칸 이름과 안내 문구, searchTerm, onWordChange, onSubmit: useQueryForm 의 searchTerm, onWordChange, search, className: 자리
// maxLength: 검색어 최대 길이. 서버 규칙(word max)보다 길게 쓰면 거절되어 목록이 비므로 그 값을 준다 (회원, 트레이너 50자)
export default function OwnerSearchForm({label, searchTerm, onWordChange, onSubmit, maxLength, className = ''}) {
    return (
        <form role="search" onSubmit={onSubmit} className={`flex h-[34px] w-[240px] min-w-0 shrink items-center rounded-[var(--prot-shared-cornerradius-9,9px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[11.67px] pl-[11.66px] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}>
            <ThemeImg className="size-[18px] flex-none" src="/images/owner-nav/icon_search.svg" darkSrc="/images/owner-nav/icon_search_dark.svg" width={18} height={18} alt=""/>
            <input
                type="text"
                name="word"
                autoComplete="off"
                enterKeyHint="search"
                aria-label={label}
                placeholder={label}
                maxLength={maxLength}
                value={searchTerm}
                onChange={onWordChange}
                className={`ml-[8px] h-[17.33px] min-w-0 flex-1 bg-transparent px-[2px] font-normal outline-none ${bodySmallClassName} ${primaryTextClassName} placeholder:text-[color:var(--prot-color-text-muted-contrast)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}
            />
        </form>
    );
}
