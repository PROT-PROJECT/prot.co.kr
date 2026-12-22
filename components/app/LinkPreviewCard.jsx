'use client';

import {useState} from "react";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";

/*
 * 외부 링크 미리보기 카드. Figma 수정본 추가 PT 일지 링크 시트(1013:6127)의 미리보기 카드 모양이다
 * 트레이너앱 링크 시트, 수업일지 작성과 수정의 첨부 자료, 회원앱과 트레이너앱 수업일지 확인의 첨부 자료가 같이 쓴다 (첨부 자료 자리는 Figma 에 없어 이 카드로 정했다, 정해야할것 트레이너-19)
 * Figma 주석대로 이미지가 없으면 이미지 자리를 접고, 제목이 없으면 제목 자리에 도메인, 출처 자리에 원래 주소를 보인다
 * 출처 줄은 '채널 이름(사이트 이름), 도메인' 이다 (Figma '서울아산병원, youtube.com'). YouTube 주소만 앞에 YouTube 아이콘을 둔다
 * 다크 시안이 없어 다른 카드와 같은 다크 색으로 그린다
 */

const cardClassName = 'flex w-full flex-col overflow-hidden rounded-[14px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const textBoxClassName = 'flex flex-col gap-[3px] px-[14px] pt-[10px] pb-[12px]';

// 출처 줄의 회색 글자. Figma 는 PROT/Color/text/secondary(#646464)다 (trainerClassNames 의 #606060 과 다르다)
const sourceTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

/*
 * preview: 링크 미리보기 응답 {url, domain, title, site_name, image_url, is_youtube}. 받는 중(undefined)이면 이미지 자리와 글자 자리를 막대로 그린다
 * isLink: 카드를 누르면 링크를 새 창으로 연다 (수업일지 작성의 첨부 자료와 수업일지 확인). 앱 웹뷰에서는 Capacitor 가 외부 주소를 외부 브라우저로 연다
 */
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

// 카드 안 이미지와 글자. 이미지 주소가 바뀌면 key 로 새로 그려 불러오지 못한 표시를 지운다
function LinkPreviewContent({preview}) {
    const sourceText = preview.title === null ? preview.url : [preview.site_name, preview.domain].filter(Boolean).join(', ');

    return (
        <>
            {preview.image_url !== null && <LinkPreviewImage imageUrl={preview.image_url}/>}
            <div className={textBoxClassName}>
                {/* 제목, 출처는 외부 사이트 값이라 한 줄로 두고 길면 말줄임한다 */}
                <p className="truncate font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{preview.title ?? preview.domain}</p>
                <p className="flex min-w-0 items-center gap-[5px]">
                    {preview.is_youtube === 1 && <Img className="flex-none" src="/images/app-link-preview/icon_youtube.svg" width={16} height={12} alt=""/>}
                    <span className={`min-w-0 truncate font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${sourceTextClassName}`}>{sourceText}</span>
                </p>
            </div>
        </>
    );
}

// 대표 이미지 (Figma 348x197). 불러오지 못하면(지워진 이미지, http 이미지) 이미지 자리를 접는다
// 다른 사이트 이미지라 next/image 의 허용 호스트에 없어서 크기를 넘기지 않고 <img> 로 그린다
function LinkPreviewImage({imageUrl}) {
    const [isFailed, setIsFailed] = useState(false);

    if (isFailed) return null;

    return (
        <div className="relative aspect-[348/197] w-full bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]">
            <Img src={imageUrl} alt="" className="absolute inset-0 size-full object-cover" onError={() => setIsFailed(true)}/>
        </div>
    );
}
