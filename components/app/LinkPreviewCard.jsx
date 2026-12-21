'use client';

import {useState} from "react";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";

const cardClassName = 'flex w-full flex-col overflow-hidden rounded-[14px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const textBoxClassName = 'flex flex-col gap-[3px] px-[14px] pt-[10px] pb-[12px]';

const sourceTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function LinkPreviewCard({preview, isLink = false}) {
    if (preview === undefined) {
        return (
            <div aria-busy="true" className={cardClassName}>
                <Skeleton className="aspect-[348/197] w-full"/>
                <div className={textBoxClassName}>
                    <Skeleton className="my-[4px] h-[16px] w-[200px] max-w-full rounded-[4px]"/>
                    <Skeleton className="my-[3px] h-[12px] w-[140px] max-w-full rounded-[4px]"/>
                </div>
            </div>
        );
    }

    const content = <LinkPreviewContent key={preview.image_url} preview={preview}/>;

    return isLink ? (
        <a href={preview.url} target="_blank" rel="noopener noreferrer" className={`cursor-pointer ${cardClassName}`}>{content}</a>
    ) : (
        <div className={cardClassName}>{content}</div>
    );
}

function LinkPreviewContent({preview}) {
    const sourceText = preview.title === null ? preview.url : [preview.site_name, preview.domain].filter(Boolean).join(', ');

    return (
        <>
            {preview.image_url !== null && <LinkPreviewImage imageUrl={preview.image_url}/>}
            <div className={textBoxClassName}>
                <p className="truncate font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{preview.title ?? preview.domain}</p>
                <p className="flex min-w-0 items-center gap-[5px]">
                    {preview.is_youtube === 1 && <Img className="flex-none" src="/images/app-link-preview/icon_youtube.svg" width={16} height={12} alt=""/>}
                    <span className={`min-w-0 truncate font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${sourceTextClassName}`}>{sourceText}</span>
                </p>
            </div>
        </>
    );
}

function LinkPreviewImage({imageUrl}) {
    const [isFailed, setIsFailed] = useState(false);

    if (isFailed) return null;

    return (
        <div className="relative aspect-[348/197] w-full bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]">
            <Img src={imageUrl} alt="" className="absolute inset-0 size-full object-cover" onError={() => setIsFailed(true)}/>
        </div>
    );
}
