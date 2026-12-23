'use client';

import {useState} from "react";
import PhotoSwiper from "@/components/app/PhotoSwiper";
import Skeleton from "@/components/app/Skeleton";
import {findCurrentCenterTrainer, formatNumber} from "@/lib/util/utils";

// 트레이너 프로필 사진 카드 (PROT / Card / Patterns, Kind=Schedule 7). 사진은 카드 크기에 맞춰 채운다
// 회원앱 트레이너 프로필(1:7709)과 트레이너앱 내 프로필(1:8497)이 같이 쓴다
// 이름은 카드 아래 이름 묶음(TrainerNameSatisfaction)으로 옮겨서 카드에는 센터명만 있다
// Figma 는 사진 한 장에 순서 뱃지('1 / 5')만 있고 넘기는 연결이 없다. 센터 사진 카드와 같이 옆으로 밀어 한 장씩 넘기게 했다 (PhotoSwiper, 사용자 지시 11-26, 정해야할것 연동-25)
//   뱃지는 지금 보는 사진 순서('2 / 5')다
// 사진은 API 의 외부 주소(S3)라 PhotoSwiper 가 Img 래퍼에 크기를 주지 않아 일반 img 로 그린다 (TrainerCard 와 같다)
// TODO: API 사진을 next/image 로 최적화하려면 next.config 의 images.remotePatterns 에 S3 주소를 더한다

const cardClassName = 'relative h-[350px] overflow-hidden rounded-[20px]';

// photos: 사진 칸 사진 [{id, url}]. 있으면 넘겨 보고, 없으면 대표 사진(fallbackPhotoUrl, 없으면 null) 한 장을 뱃지 없이 깐다. 둘 다 없으면 사진 없이 바탕만 그린다
// name: 트레이너 이름 (사진 대체 글자), centerName: 센터명
// isShown: 이 카드를 담은 시트가 열렸는지 (트레이너앱 프로필 미리보기 시트. 열릴 때마다 첫 사진으로 되돌리고 닫힌 동안 자동 넘김을 멈춘다). 화면에 늘 보이면 주지 않는다
export default function TrainerPhotoCard({photos, fallbackPhotoUrl, name, centerName, isShown, likeCount = 0}) {
    const [photoIndex, setPhotoIndex] = useState(0);
    // 사진 칸 사진이 없으면 대표 사진 한 장만 넘긴다 (한 장이라 끌어도 움직이지 않는다). 둘 다 없으면 바탕 위에 오버레이만 남는다
    const slidePhotos = photos.length > 0
        ? photos.map(photo => ({key: photo.id, url: photo.url}))
        : (fallbackPhotoUrl === null ? [] : [{key: 'fallback', url: fallbackPhotoUrl}]);

    return (
        <div className={`${cardClassName} bg-[linear-gradient(128.65980712960777deg,rgb(106,106,106)_0%,rgb(78,78,78)_100%)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)]`}>
            {/* 그라데이션, 뱃지, 센터명은 사진 위 오버레이에 그리고, 그 위를 끌어도 사진이 넘어간다 (PhotoSwiper) */}
            <PhotoSwiper photos={slidePhotos} photoName={name} isShown={isShown} onPhotoIndexChange={setPhotoIndex}>
                {/* 사진 순서는 API 값이라 뱃지 폭을 고정하지 않는다. Figma 수정본 뱃지(PROT / Badge Kind=Neutral, Size=Small)는 글자가 8px 안쪽에 있다 */}
                {photos.length > 0 && (
                    <span className="absolute top-[11px] left-[18px] flex h-[28px] items-center justify-center rounded-[100px] bg-[var(--prot-color-text-primary-alpha-55)] px-[8px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]">{photoIndex + 1} / {photos.length}</span>
                )}
                {/* 센터명은 길면 줄바꿈되고 사진 아래쪽에 붙은 채 위로 늘어난다. 근무 중인 센터가 없으면(트레이너앱 내 프로필) 그리지 않는다 */}
                {likeCount > 0 && (
                    <p className="absolute right-[18px] bottom-[16px] flex items-center gap-[5px] font-medium text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)]">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-8-4.9-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.1-8 11-8 11Z"/></svg>
                        <span className="sr-only">만족한 회원</span>
                        {formatNumber(likeCount)}
                    </p>
                )}
                {centerName !== null && (
                    <p className="absolute right-[80px] bottom-[16px] left-[18px] font-medium wrap-anywhere opacity-90 text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)]">{centerName}</p>
                )}
            </PhotoSwiper>
        </div>
    );
}

// 사진 카드를 받기 전 자리. 카드와 같은 크기, 모서리의 상자다
export function TrainerPhotoCardSkeleton() {
    return <Skeleton className={cardClassName}/>;
}

// 트레이너 상세 응답(회원 GET /api/trainers/{trainer}, 트레이너 GET /api/trainer/profile 의 TrainerDetailResource)으로 그리는 사진 카드 (06 프론트 연동 6)
// 사진은 trainer_profile.photo_imgs 를 넘겨 보고, 없으면 대표 사진(img), 둘 다 없으면 사진 없이 바탕만 그린다. 순서 뱃지(1 / 5)는 사진 칸 사진이 있을 때만 그린다
// 센터명은 지금 센터(is_current) 이름이다. 근무 중인 센터가 없는 트레이너(트레이너앱 내 프로필)는 센터명 줄을 비운다
// isShown: 카드를 담은 시트가 열렸는지 (TrainerPhotoCard)
export function TrainerDetailPhotoCard({trainer, isShown, likeCount}) {
    const currentCenterTrainer = findCurrentCenterTrainer(trainer.centers);

    return (
        <TrainerPhotoCard
            photos={trainer.trainer_profile.photo_imgs}
            fallbackPhotoUrl={trainer.img === null ? null : trainer.img.url}
            name={`${trainer.name} 트레이너`}
            centerName={currentCenterTrainer === undefined ? null : currentCenterTrainer.center.name}
            isShown={isShown}
            likeCount={likeCount}
        />
    );
}
