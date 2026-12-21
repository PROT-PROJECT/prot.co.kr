'use client';

import {useState} from "react";
import PhotoSwiper from "@/components/app/PhotoSwiper";

const cardClassName = 'relative h-[140px] overflow-clip rounded-[var(--prot-shared-cornerradius-14,14px)]';

const contentClassName = 'flex items-end gap-[8px] pr-[13.73px] pb-[14.15px] pl-[18px]';

const nameBoxClassName = 'relative mb-[3.42px] flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-2,2px)]';

const nameClassName = 'line-clamp-2 font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-inverse)]';

export default function CenterPhotoCard({name, photos, nameAs: NameTag = 'p', nameId, isShown, className = ''}) {
    const [photoIndex, setPhotoIndex] = useState(0);

    if (photos.length === 0) {
        return (
            <div className={`${cardClassName} ${contentClassName} bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
                <span className="absolute -top-[30px] -right-[30px] size-[120px] rounded-[var(--prot-shared-cornerradius-60,60px)] border border-[var(--prot-color-surface-default-alpha-18)] dark:border-[var(--prot-dark-border-default)]"/>
                <div className={nameBoxClassName}>
                    <NameTag id={nameId} className={`${nameClassName} dark:text-[color:var(--prot-dark-text-secondary)]`}>{name}</NameTag>
                </div>
            </div>
        );
    }

    return (
        <div className={`${cardClassName} bg-[var(--prot-color-supporting-464646)] dark:bg-[var(--prot-dark-surface-selected)] ${className}`}>
            <PhotoSwiper photos={photos} photoName={name} isShown={isShown} onPhotoIndexChange={setPhotoIndex} overlayClassName={contentClassName}>
                <div className={nameBoxClassName}>
                    <NameTag id={nameId} className={nameClassName}>{name}</NameTag>
                </div>
                <span className="flex h-[26px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-100,100px)] bg-[var(--prot-color-text-primary-alpha-50)] px-[8px] py-[var(--prot-shared-paddingtop-4,4px)] dark:bg-[var(--prot-dark-surface-selected)]">
                    <span className="text-center font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]">{photoIndex + 1} / {photos.length}</span>
                </span>
            </PhotoSwiper>
        </div>
    );
}
