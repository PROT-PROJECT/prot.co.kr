'use client';

// 대표 웹 목록 아래 페이지 번호. Figma 회원 상담 신청 내역(1:730) 등의 button 프레임 (30x30, 간격 6px)
// 처음, 이전, 번호, 다음, 마지막 순서다. 고른 번호만 브랜드 색으로 칠한다
// 페이지가 많아도 줄이 넘치지 않게 지금 페이지가 든 10개 묶음의 번호만 그린다 (components/Pagination.jsx 와 같은 단위)
// 페이지를 바꾸면 목록 맨 위부터 보이게 화면을 맨 위로 올린다
// page: 지금 페이지, lastPage: 마지막 페이지, onChangePage: 페이지를 바꿀 때 (번호를 넘긴다)

const pageGroupSize = 10;

const buttonClassName = 'flex size-[30px] cursor-pointer items-center justify-center rounded-[7px] border px-[8px] py-[5px] text-center text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] font-bold whitespace-nowrap';

const defaultClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const selectedClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

export default function OwnerPagination({page: requestedPage, lastPage, onChangePage, className = ''}) {
    // 주소에 0, 음수, 마지막보다 큰 번호가 들어와도 번호 줄이 깨지지 않게 1 ~ lastPage 안으로 맞춘다
    const page = Math.min(Math.max(requestedPage, 1), lastPage);
    const groupStartPage = Math.floor((page - 1) / pageGroupSize) * pageGroupSize + 1;
    const groupEndPage = Math.min(groupStartPage + pageGroupSize - 1, lastPage);
    const pageNumbers = Array.from({length: groupEndPage - groupStartPage + 1}, (_, index) => groupStartPage + index);
    const prevButtons = [
        {label: '‹‹', ariaLabel: '처음 페이지', target: 1},
        {label: '‹', ariaLabel: '이전 페이지', target: Math.max(page - 1, 1)},
    ];
    const nextButtons = [
        {label: '›', ariaLabel: '다음 페이지', target: Math.min(page + 1, lastPage)},
        {label: '››', ariaLabel: '마지막 페이지', target: lastPage},
    ];

    const changePage = targetPage => {
        onChangePage(targetPage);
        document.documentElement.scrollTop = 0;
    };

    const renderMoveButton = button => (
        <button key={button.ariaLabel} type="button" aria-label={button.ariaLabel} onClick={() => changePage(button.target)} className={`${buttonClassName} ${defaultClassName}`}>
            {button.label}
        </button>
    );

    return (
        <nav aria-label="페이지" className={`flex items-center justify-center gap-[6px] ${className}`}>
            {prevButtons.map(renderMoveButton)}
            {pageNumbers.map(pageNumber => (
                <button
                    key={pageNumber}
                    type="button"
                    aria-current={pageNumber === page ? 'page' : undefined}
                    onClick={() => changePage(pageNumber)}
                    className={`${buttonClassName} ${pageNumber === page ? selectedClassName : defaultClassName}`}
                >
                    {pageNumber}
                </button>
            ))}
            {nextButtons.map(renderMoveButton)}
        </nav>
    );
}
