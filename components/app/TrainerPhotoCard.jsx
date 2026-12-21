'use client';

import {useState} from "react";
import PhotoSwiper from "@/components/app/PhotoSwiper";
import Skeleton from "@/components/app/Skeleton";
import {findCurrentCenterTrainer} from "@/lib/util/utils";

const cardClassName = 'relative h-[350px] overflow-hidden rounded-[20px]';

export default function TrainerPhotoCard({photos, fallbackPhotoUrl, name, centerName, isShown}) {
    const [photoIndex, setPhotoIndex] = useState(0);
    const slidePhotos = photos.length > 0
        ? photos.map(photo => ({key: photo.id, url: photo.url}))
        : (fallbackPhotoUrl === null ? [] : [{key: 'fallback', url: fallbackPhotoUrl}]);

    return (
        <div className={`${cardClassName} bg-[linear-gradient(128.65980712960777deg,rgb(106,106,106)_0%,rgb(78,78,78)_100%)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)]`}>
            <PhotoSwiper photos={slidePhotos} photoName={name} isShown={isShown} onPhotoIndexChange={setPhotoIndex}>
                {photos.length > 0 && (
                    <span className="absolute top-[11px] left-[18px] flex h-[28px] items-center justify-center rounded-[100px] bg-[var(--prot-color-text-primary-alpha-55)] px-[8px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]">{photoIndex + 1} / {photos.length}</span>
                )}
                {centerName !== null && (
                    <p className="absolute right-[18px] bottom-[16px] left-[18px] font-medium wrap-anywhere opacity-90 text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)]">{centerName}</p>
                )}
            </PhotoSwiper>
        </div>
    );
}

export function TrainerPhotoCardSkeleton() {
    return <Skeleton className={cardClassName}/>;
}

export function TrainerDetailPhotoCard({trainer, isShown}) {
    const currentCenterTrainer = findCurrentCenterTrainer(trainer.centers);

    return (
        <TrainerPhotoCard
            photos={trainer.trainer_profile.photo_imgs}
            fallbackPhotoUrl={trainer.img === null ? null : trainer.img.url}
            name={`${trainer.name} 트레이너`}
            centerName={currentCenterTrainer === undefined ? null : currentCenterTrainer.center.name}
            isShown={isShown}
        />
    );
}
