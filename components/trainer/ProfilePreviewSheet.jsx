'use client';

import {useEffect, useId, useState} from "react";
import BottomSheet from "@/components/app/BottomSheet";
import TrainerProfileDetail from "@/components/app/TrainerProfileDetail";
import ProfileSheetHeader from "@/components/trainer/ProfileSheetHeader";
import {sheetDimClassName, sheetPanelClassName} from "@/components/trainer/profileClassNames";

export default function ProfilePreviewSheet({profile, isOpen, onClose}) {
    const titleId = useId();
    const [openCount, setOpenCount] = useState(0);

    useEffect(() => {
        if (isOpen) setOpenCount(count => count + 1);
    }, [isOpen]);

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName={sheetDimClassName}
            labelledBy={titleId}
            panelClassName={`flex h-[calc(100dvh-env(safe-area-inset-top)-48px)] flex-col ${sheetPanelClassName}`}
        >
            <ProfileSheetHeader title="프로필 미리보기" titleId={titleId} description="회원에게 보이는 프로필이에요. 저장하기 전에 고친 내용으로 보여드려요." onClose={onClose}/>

            <div key={openCount} className="mt-[20px] min-h-0 flex-1 overflow-y-auto overscroll-contain px-[20px] pb-[24px]">
                <TrainerProfileDetail trainer={profile} isShown={isOpen}/>
            </div>
        </BottomSheet>
    );
}
