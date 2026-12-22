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

/*
 * 수업일지에 외부 링크를 붙이는 바텀시트. Figma 수정본 수업일지 · 외부 URL 미리보기 (선택)(1013:6052) 의 외부 자료 첨부 · 링크를 입력한 상태(1013:6127) 390x563
 * Figma 는 이 시트를 여는 버튼과, 회원이 수업일지에서 링크를 보는 모습을 그리지 않았고 다크 시안도 없다 (프레임 이름이 '(선택)' 이다, 정해야할것 트레이너-19)
 *   그래서 수업일지 작성, 수정 화면의 첨부 자료 줄(LessonJournalForm)이 이 시트를 연다 (사용자 지시 12-07, 고객 확인 전 기본안). 다크는 다른 시트와 같은 다크 색으로 그린다
 * 미리보기: 주소를 넣고 잠시 멈추면 링크 미리보기 API(GET /api/trainer/link-previews)로 제목, 출처, 대표 이미지(YouTube 는 영상 썸네일, 그 밖은 og:image)를 받아 LinkPreviewCard 로 그린다
 *   미리보기를 받지 못해도(응답 없음, 서버 오류) 링크는 붙일 수 있어서 오류 화면이나 알림 없이 제목 없는 모습으로 둔다 (useLinkPreviewQuery)
 *   서버가 주소 형식을 거절하면(422, 화면의 주소 검사보다 서버가 엄격하다) 주소 칸 아래에 다시 확인하라는 문구를 두고 [링크 첨부]를 막는다
 * [링크 첨부]는 주소 칸의 링크를 수업일지 작성 칸에 붙이고 시트를 닫는다. 저장은 수업일지 보내기, 임시저장, 수정 후 보내기가 한다 (사용자 지시 12-07)
 *   주소 칸을 비우고 누르면 붙인 링크를 뗀다. http, https 주소가 아니면 누를 수 없다
 *   www.naver.com 처럼 http://, https:// 없이 넣은 주소는 앞에 https:// 를 붙여 미리보기를 받고 붙인다 (사용자 지시 12-08)
 * [취소]는 바꾼 주소를 버리고 시트를 닫는다. 딤을 누르거나 아래로 끌어내려도 닫힌다 (BottomSheet). 닫을 때 주소 칸을 붙인 링크로 되돌려, 다시 열었을 때 지난번 주소가 보이지 않게 한다
 * Figma 가운뎃점은 쉼표로 쓴다 (연동-6)
 */

const fieldLabelClassName = `font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${primaryTextClassName}`;

// 주소를 다 쓸 때까지 미리보기를 부르지 않고 기다리는 시간(ms)
const PREVIEW_DELAY = 500;

// isOpen: 열림 여부, onClose: 닫기, linkUrl: 지금 붙인 링크 (없으면 null), onAttach: 링크 첨부를 눌렀을 때 (주소, 뗄 때는 null)
export default function JournalLinkSheet({isOpen, onClose, linkUrl, onAttach}) {
    const titleId = useId();
    const urlInputId = useId();
    const [url, setUrl] = useState(linkUrl ?? '');
    const trimmedUrl = url.trim();
    // 미리보기를 받고 붙일 주소 (https:// 없이 넣었으면 붙인 주소)
    const normalizedUrl = normalizeLinkUrl(trimmedUrl);
    const debouncedUrl = useDebouncedValue(isHttpUrl(normalizedUrl) ? normalizedUrl : '', PREVIEW_DELAY);
    // 지금 붙인 링크는 첨부 자료 줄이 이미 미리보기를 받아서 기다리지 않고 바로 쓴다 (임시저장 불러오기로 링크가 바뀐 뒤 열었을 때 막대가 보이지 않게)
    const previewUrl = isHttpUrl(normalizedUrl) && normalizedUrl === linkUrl ? normalizedUrl : debouncedUrl;
    const isPreviewUrlCurrent = previewUrl === normalizedUrl;

    // 열 때 주소 칸을 지금 붙인 링크로 채운다. 임시저장 불러오기로 붙인 링크가 바뀌어도 이 시트는 닫혀 있어 다음에 열 때 채운다
    useEffect(() => {
        if (isOpen) setUrl(linkUrl ?? '');
    }, [isOpen, linkUrl]);

    const {preview, isRejectedUrl: isPreviewUrlRejected} = useTrainerLinkPreviewQuery(previewUrl, {enabled: isOpen});

    // 지금 주소 칸의 주소를 서버가 거절했는지
    const isCurrentUrlRejected = isPreviewUrlCurrent && isPreviewUrlRejected;
    const isUrlValid = isHttpUrl(normalizedUrl) && !isCurrentUrlRejected;
    // 붙일 주소가 맞거나, 붙인 링크를 떼려고 주소 칸을 비웠을 때 누를 수 있다
    const canAttach = isUrlValid || (trimmedUrl === '' && linkUrl !== null);

    // 닫을 때 주소 칸을 붙인 링크로 되돌린다 (취소, 딤, 끌어내리기)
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
            {/* 손잡이는 공용 SheetHandle 을 쓴다. Figma 손잡이(34x4, #d1d1d1, 위 12px)보다 조금 넓고 색이 다르다 */}
            <SheetHandle onClose={closeSheet} className="top-[2px]"/>

            <div className="flex w-full flex-col gap-[6px] text-center">
                <h2 id={titleId} className={inputSheetTitleClassName}>추가 PT 일지 링크</h2>
                <p className={inputSheetDescriptionClassName}>외부 수업일지와 함께 회원에게 보낼 링크예요.</p>
            </div>

            <div className="flex w-full flex-col gap-[6px]">
                <label htmlFor={urlInputId} className={fieldLabelClassName}>URL</label>
                <div className="flex h-[46px] items-center gap-[8px] rounded-[12px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-canvas)] px-[14px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
                    <ThemeImg className="flex-none" src="/images/trainer-journal-link/icon_link.svg" darkSrc="/images/trainer-journal-link/icon_link_dark.svg" width={18} height={18} alt=""/>
                    {/* 주소는 길어도 한 줄로 두고 칸 안에서 옆으로 넘긴다 */}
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
                    {/* 주소를 고치는 중(미리보기를 부를 주소가 아직 바뀌기 전)이면 받는 중 모습이다 */}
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
