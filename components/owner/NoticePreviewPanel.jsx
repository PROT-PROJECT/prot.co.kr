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

export default function NoticePreviewPanel({isOpen, onClose, post}) {
    const titleId = useId();
    const hasBody = hasEditorContent(post.description);

    return (
        <SidePanel
            isOpen={isOpen}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="w-[439.937px] bg-[var(--prot-color-supporting-fcfcfc)] drop-shadow-[-14.365px_0px_23.941px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <div className="flex h-full flex-col">
                <OwnerPanelHeader onClose={onClose} className="justify-between pl-[26px]">
                    <h2 id={titleId} className={`mt-[26px] whitespace-nowrap ${dialogTitleClassName}`}>미리 보기</h2>
                </OwnerPanelHeader>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-[15.51px] pb-[22.57px]">
                    <p className={`text-center font-bold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>헬스장 소식</p>

                    <div className="px-[22.57px]">
                        <div className="mt-[20.11px] flex items-start gap-[9.02px]">
                            <span className={`flex-none rounded-[var(--prot-shared-cornerradius-12-461501121520996,12.462px)] px-[7.508px] py-[1.815px] font-bold whitespace-nowrap ${bodySmallClassName} ${postBadgeColorClassName}`}>{postBadgeLabels[post.type]}</span>
                            <span className={`mt-[1.43px] font-normal whitespace-nowrap ${bodySmallClassName} ${tertiaryTextClassName}`}>{post.date}</span>
                        </div>

                        <h3 className={`mt-[12.83px] wrap-anywhere font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{post.title}</h3>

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
