'use client';

import {useState} from "react";
import PhotoSwiper from "@/components/app/PhotoSwiper";

// 센터 자세히보기의 센터명 카드 (PROT / Card, Kind=Content 40). 회원앱, 트레이너앱 자세히보기 시트(CenterDetailSheet)와 대표 웹 센터 미리보기(SettingsPreviewPanel)가 같이 쓴다
// Figma 자세히보기(1:4387, 1:3944, 트레이너앱 12:20448)와 센터 미리보기(1:15198)는 빨간 브랜드색 카드에 '사진 1 / 12' 뱃지만 있고 사진을 넘기는 모습이 없다
// 대표가 올린 센터 사진을 볼 곳이 없어서 사진이 있으면 카드에 사진을 깔고 옆으로 밀어 넘기게 했다 (PhotoSwiper, 사용자 지시 11-26, 정해야할것 연동-8)
//   뱃지는 지금 보는 사진 순서('1 / 3')다. Figma 뱃지의 '사진' 글자는 쓰지 않는다
//   센터명이 사진 위에서도 읽히게 아래쪽에 어두운 그라데이션 오버레이를 깐다 (트레이너 사진 카드 TrainerPhotoCard 와 같은 그라데이션)
//   시트, 패널을 열 때마다 첫 사진부터 보인다
//   빨간 브랜드색 카드는 사진이 없을 때만 그리고 뱃지를 그리지 않는다

const cardClassName = 'relative h-[140px] overflow-clip rounded-[var(--prot-shared-cornerradius-14,14px)]';

// 센터명과 뱃지 줄. 브랜드색 카드는 카드 자체에, 사진 카드는 사진 위 오버레이(PhotoSwiper overlayClassName)에 준다
const contentClassName = 'flex items-end gap-[8px] pr-[13.73px] pb-[14.15px] pl-[18px]';

const nameBoxClassName = 'relative mb-[3.42px] flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-2,2px)]';

// 센터명은 API 값이라 두 줄까지 보이고 넘치면 말줄임한다
const nameClassName = 'line-clamp-2 font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-inverse)]';

// name: 센터명, photos: 센터 사진 [{key, url}] (없으면 빈 배열)
// nameAs: 센터명 태그 (시트는 시트 제목이라 h2, 미리보기는 p), nameId: 센터명 요소 id (시트 labelledBy)
// isShown: 이 카드를 담은 시트, 패널이 열렸는지 (열릴 때마다 첫 사진으로 되돌린다)
// className: 카드 바깥 여백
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
                {/* Figma 는 폭 52px 고정이라 글자가 상자 밖으로 나온다. 사진 순서가 바뀌는 글자라 안쪽 여백으로 폭을 정한다 */}
                <span className="flex h-[26px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-100,100px)] bg-[var(--prot-color-text-primary-alpha-50)] px-[8px] py-[var(--prot-shared-paddingtop-4,4px)] dark:bg-[var(--prot-dark-surface-selected)]">
                    <span className="text-center font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]">{photoIndex + 1} / {photos.length}</span>
                </span>
            </PhotoSwiper>
        </div>
    );
}
