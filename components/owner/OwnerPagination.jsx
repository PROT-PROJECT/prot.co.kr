'use client';

const pageGroupSize = 10;

const buttonClassName = 'flex size-[30px] cursor-pointer items-center justify-center rounded-[7px] border px-[8px] py-[5px] text-center text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] font-bold whitespace-nowrap';

const defaultClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const selectedClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

export default function OwnerPagination({page: requestedPage, lastPage, onChangePage, className = ''}) {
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
