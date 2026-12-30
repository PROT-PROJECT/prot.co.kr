'use client';

import "@/public/css/quill.css";
import {useId} from "react";
import Img from "@/components/Img";
import EditorContent from "@/components/EditorContent";
import SidePanel from "@/components/owner/SidePanel";
import OwnerPanelHeader from "@/components/owner/OwnerPanelHeader";
import {noticeBodyClassName, postBadgeColorClassName, postBadgeLabels} from "@/components/app/NewsPostDetail";
import {hasEditorContent} from "@/lib/util/utils";
import {bodySmallClassName, dialogTitleClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";

// 공지 이벤트03_미리보기(1:15118, 다크 31:37190). 게시글 작성, 수정 화면의 미리보기 버튼으로 띄우는 오른쪽 패널
// Figma 연결: 미리보기(31:69982, 31:70045) → OVERLAY MANUAL, MOVE_IN LEFT 0.3초 EASE_OUT, 딤 rgba(0,0,0,0.45), 딤 클릭 NONE. 닫기(1:15134) → CLOSE
//   MANUAL 자리(-130.19, -91.47)를 버튼 자리(1132.35, 93.56)에 더하면 패널 왼쪽 위가 (1002.16, 2.09)라 화면 오른쪽 끝에 붙는 높이 960 패널이다. 그래서 SidePanel 로 띄운다
// 패널 안 글은 작성 중인 폼 값(분류, 제목, 본문, 첨부 이미지)을 보여 준다. 미리보기는 쓴 글이 회원 앱에 어떻게 보이는지 확인하는 화면이라서다
//   Figma 의 5월 휴무 안내 글은 폼에 쓴 글의 예시로 본다. 게시일은 폼이 정한다 (예약은 발행 시각, 이미 게시한 글은 게시일, 아니면 오늘)
//   본문은 에디터 HTML 이라 회원앱 게시글(NewsNoticePost)과 같이 EditorContent 와 noticeBodyClassName(문단 사이 20px, 서식 H1, H2, 링크)으로 그린다
//     Figma 는 문단 사이가 40.92px, 43.38px 로 다르지만, 미리보기는 쓴 글이 회원 앱에 어떻게 보이는지 보는 화면이라 회원앱 게시글 모양을 따른다
//   첨부 이미지는 Figma 공지 이미지 자리(PROT / Card Kind=Quiet)의 둥근 모서리로 첨부 순서대로 쌓는다. 회원앱 게시글(NewsNoticePost)처럼 사진은 원래 비율 그대로다
//   여러 장일 때 모습은 Figma 에 없어 회원앱 게시글처럼 세로로 쌓고 사이 12px 로 정했다 (사용자 지시 11-26)
// Figma 머리 제목(헬스장 소식)은 가운데보다 93.87px 오른쪽에 있어서 회원앱 게시글 화면(NewsPostDetail)처럼 가운데에 둔다
// Figma 머리 왼쪽 뒤로가기 아이콘은 투명(opacity 0)이라 그리지 않는다
// 분류 뱃지 글자와 색은 회원앱 게시글(NewsPostDetail)의 값을 같이 쓴다. 이벤트 모습은 Figma 에 없어서 공지 뱃지와 같은 색이다 (사용자 지시 11-26)

// isOpen: 열림, onClose: 닫기
// post: 폼 값 {type, title, description(본문 에디터 HTML), imageUrls(첨부 이미지 주소), date(게시일 '2026.05.01')}
export default function NoticePreviewPanel({isOpen, onClose, post}) {
    const titleId = useId();
    // 에디터는 빈 본문도 '<p><br></p>' 같은 HTML 이라 글자, 이미지, 영상이 있을 때만 본문 자리를 그린다
    const hasBody = hasEditorContent(post.description);

    return (
        <SidePanel
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="w-[439.937px] bg-[var(--prot-color-supporting-fcfcfc)] drop-shadow-[-14.365px_0px_23.941px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <div className="flex h-full flex-col">
                {/* 머리줄. 제목은 줄 가운데보다 0.94px 위에 있다 */}
                <OwnerPanelHeader onClose={onClose} className="justify-between pl-[26px]">
                    <h2 id={titleId} className={`mt-[26px] whitespace-nowrap ${dialogTitleClassName}`}>미리 보기</h2>
                </OwnerPanelHeader>

                {/* 회원 앱 헬스장 소식 화면. 패널 안에서 스크롤한다 */}
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-[15.51px] pb-[22.57px]">
                    <p className={`text-center font-bold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>헬스장 소식</p>

                    <div className="px-[22.57px]">
                        <div className="mt-[20.11px] flex items-start gap-[9.02px]">
                            <span className={`flex-none rounded-[var(--prot-shared-cornerradius-12-461501121520996,12.462px)] px-[7.508px] py-[1.815px] font-bold whitespace-nowrap ${bodySmallClassName} ${postBadgeColorClassName}`}>{postBadgeLabels[post.type]}</span>
                            <span className={`mt-[1.43px] font-normal whitespace-nowrap ${bodySmallClassName} ${tertiaryTextClassName}`}>{post.date}</span>
                        </div>

                        {/* 제목은 쓴 글이라 길면 줄을 바꾼다 */}
                        <h3 className={`mt-[12.83px] wrap-anywhere font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{post.title}</h3>

                        {/* 공지 이미지 (PROT / Card Kind=Quiet 자리). 다크 시안은 단색이다. 사진은 미디어 저장소(S3)나 고른 파일 주소라 next/image 최적화 대신 그대로 그린다 */}
                        {post.imageUrls.length > 0 && (
                            <div className="mt-[22.51px] flex flex-col gap-[12px]">
                                {post.imageUrls.map(url => (
                                    <div key={url} className="overflow-hidden rounded-[31.154px] bg-[var(--prot-color-supporting-edede9)] dark:bg-[var(--prot-dark-background-secondary)]">
                                        <Img className="block w-full" src={url} alt=""/>
                                    </div>
                                ))}
                            </div>
                        )}

                        {hasBody && (
                            <div className={`mt-[24.74px] font-normal wrap-anywhere text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${secondaryTextClassName} ${noticeBodyClassName}`}>
                                <EditorContent description={post.description}/>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </SidePanel>
    );
}
