'use client';

import {useEffect, useId, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import LinkPreviewCard from "@/components/app/LinkPreviewCard";
import SheetHandle from "@/components/app/SheetHandle";
import {
    bodySmallClassName,
    captionClassName,
    inputSheetCancelButtonClassName,
    inputSheetDescriptionClassName,
    inputSheetPanelClassName,
    inputSheetSubmitButtonClassName,
    inputSheetTitleClassName,
    primaryTextClassName,
} from "@/components/trainer/trainerClassNames";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import useTrainerLinkPreviewQuery from "@/hooks/useTrainerLinkPreviewQuery";
import {LESSON_JOURNAL_LINK_URL_MAX_LENGTH} from "@/lib/util/constants";
import {isHttpUrl, normalizeLinkUrl} from "@/lib/util/utils";

const fieldLabelClassName = `font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${primaryTextClassName}`;

const PREVIEW_DELAY = 500;

export default function JournalLinkSheet({isOpen, onClose, linkUrl, onAttach}) {
    const titleId = useId();
    const urlInputId = useId();
    const [url, setUrl] = useState(linkUrl ?? '');
    const trimmedUrl = url.trim();
    const normalizedUrl = normalizeLinkUrl(trimmedUrl);
    const debouncedUrl = useDebouncedValue(isHttpUrl(normalizedUrl) ? normalizedUrl : '', PREVIEW_DELAY);
    const previewUrl = isHttpUrl(normalizedUrl) && normalizedUrl === linkUrl ? normalizedUrl : debouncedUrl;
    const isPreviewUrlCurrent = previewUrl === normalizedUrl;

    useEffect(() => {
        if (isOpen) setUrl(linkUrl ?? '');
    }, [isOpen, linkUrl]);

    const {preview, isRejectedUrl: isPreviewUrlRejected} = useTrainerLinkPreviewQuery(previewUrl, {enabled: isOpen});

    const isCurrentUrlRejected = isPreviewUrlCurrent && isPreviewUrlRejected;
    const isUrlValid = isHttpUrl(normalizedUrl) && !isCurrentUrlRejected;
    const canAttach = isUrlValid || (trimmedUrl === '' && linkUrl !== null);

    const closeSheet = () => {
        setUrl(linkUrl ?? '');
        onClose();
    };

    const attachLink = () => {
        const attachedUrl = normalizedUrl === '' ? null : normalizedUrl;
        onAttach(attachedUrl);
        setUrl(attachedUrl ?? '');
        onClose();
    };

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={closeSheet}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={inputSheetPanelClassName}
        >
            <SheetHandle onClose={closeSheet} className="top-[2px]"/>

            <div className="flex w-full flex-col gap-[6px] text-center">
                <h2 id={titleId} className={inputSheetTitleClassName}>추가 PT 일지 링크</h2>
                <p className={inputSheetDescriptionClassName}>외부 수업일지와 함께 회원에게 보낼 링크예요.</p>
            </div>

            <div className="flex w-full flex-col gap-[6px]">
                <label htmlFor={urlInputId} className={fieldLabelClassName}>URL</label>
                <div className="flex h-[46px] items-center gap-[8px] rounded-[12px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-canvas)] px-[14px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
                    <ThemeImg className="flex-none" src="/images/trainer-journal-link/icon_link.svg" darkSrc="/images/trainer-journal-link/icon_link_dark.svg" width={18} height={18} alt=""/>
                    <input
                        id={urlInputId}
                        type="url"
                        inputMode="url"
                        autoComplete="off"
                        value={url}
                        maxLength={LESSON_JOURNAL_LINK_URL_MAX_LENGTH}
                        onChange={event => setUrl(event.target.value)}
                        className={`min-w-0 flex-1 bg-transparent font-normal outline-none select-text ${bodySmallClassName} ${primaryTextClassName}`}
                    />
                </div>
                {isCurrentUrlRejected && <p className={`font-normal ${captionClassName} text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]`}>링크 주소를 다시 확인해주세요.</p>}
            </div>

            {isUrlValid && (
                <div className="flex w-full flex-col gap-[8px]">
                    <p className={fieldLabelClassName}>미리보기</p>
                    <LinkPreviewCard preview={isPreviewUrlCurrent ? preview : undefined}/>
                </div>
            )}

            <div className="flex w-full items-start gap-[8px]">
                <button type="button" onClick={closeSheet} className={inputSheetCancelButtonClassName}>취소</button>
                <button type="button" disabled={!canAttach} onClick={attachLink} className={inputSheetSubmitButtonClassName}>링크 첨부</button>
            </div>
        </BottomSheet>
    );
}
