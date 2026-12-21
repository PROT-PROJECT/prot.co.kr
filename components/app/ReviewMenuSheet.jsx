'use client';

import {useId} from "react";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";

const reviewSheetDimClassName = 'bg-[rgba(0,0,0,0.45)]';

const reviewSheetPanelClassName = 'overflow-y-auto overscroll-contain rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-supporting-fcfcfc)] px-[20px] pb-[calc(12px+env(safe-area-inset-bottom))] drop-shadow-[0px_-8px_15px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const dangerTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]';

const menuRowClassName = 'border-b border-[var(--prot-color-supporting-0f172a-alpha-7)] last:border-b-0 dark:border-[var(--prot-dark-border-default)]';

const menuButtonClassName = 'flex h-[56px] w-full cursor-pointer items-center gap-[12px] px-[4px] text-left font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] disabled:cursor-default disabled:opacity-50';

const menuIconProps = {width: 20, height: 20, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, className: 'flex-none'};

const reportIconPath = 'M4.5 17.5V3.5M4.5 4h9.5l-1.8 3.5L14 11H4.5';

const editIconPath = 'M12.8 3.7l3.5 3.5L7.5 16H4v-3.5l8.8-8.8Z';

const deleteIconPath = 'M3.5 5.5h13M8 5.5V4h4v1.5M5.5 5.5l.8 11h7.4l.8-11M8.5 8.5v5M11.5 8.5v5';

export default function ReviewMenuSheet({isOpen, onClose, isMine, onEdit, onDelete, isDeleting, onReport, isReporting}) {
    const titleId = useId();

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName={reviewSheetDimClassName} panelClassName={`${reviewSheetPanelClassName} pt-[28px]`} labelledBy={titleId}>
            <SheetHandle onClose={onClose}/>
            <h2 id={titleId} className="sr-only">리뷰 메뉴</h2>
            <ul>
                {isMine ? (
                    <>
                        <li className={menuRowClassName}>
                            <button type="button" onClick={onEdit} className={`${menuButtonClassName} ${primaryTextClassName}`}>
                                <svg {...menuIconProps}><path d={editIconPath}/></svg>
                                수정
                            </button>
                        </li>
                        <li className={menuRowClassName}>
                            <button type="button" onClick={onDelete} disabled={isDeleting} className={`${menuButtonClassName} ${dangerTextClassName}`}>
                                <svg {...menuIconProps}><path d={deleteIconPath}/></svg>
                                삭제
                            </button>
                        </li>
                    </>
                ) : (
                    <li className={menuRowClassName}>
                        <button type="button" onClick={onReport} disabled={isReporting} className={`${menuButtonClassName} ${dangerTextClassName}`}>
                            <svg {...menuIconProps}><path d={reportIconPath}/></svg>
                            신고하기
                        </button>
                    </li>
                )}
            </ul>
        </BottomSheet>
    );
}
