'use client';

import {useEffect, useId, useState} from "react";
import BottomSheet from "@/components/app/BottomSheet";
import TrainerProfileDetail from "@/components/app/TrainerProfileDetail";
import ProfileSheetHeader from "@/components/trainer/ProfileSheetHeader";
import {sheetDimClassName, sheetPanelClassName} from "@/components/trainer/profileClassNames";

/*
 * 트레이너 프로필 편집의 미리보기 바텀시트. Figma 에 미리보기를 누른 뒤 모습이 없어 정했다 (사용자 지시 12-08, 정해야할것 트레이너-9. 고객 확인 전 기본안)
 * 회원앱 트레이너 프로필(1:7709), 트레이너앱 내 프로필(1:8497)과 같은 본문(TrainerProfileDetail)을 저장하기 전 편집 값으로 그린다
 *   사진 카드, 이름과 만족한 회원 수, 소개와 한마디, 자격증과 경력이다. 경력 연차와 전문분야는 프로필 화면에 나오지 않는 값이라 미리보기에도 없다
 * 시트 틀은 프로필 편집의 다른 시트(경력, 자격증, 전문분야)와 같은 손잡이, 제목, 닫기 X, 안내 문구다. 위쪽 48px 만 남기고 화면을 덮고, 내용은 시트 안에서 스크롤한다
 * 손잡이, X 로 닫고 딤을 누르거나 아래로 끌어내려도 닫힌다 (BottomSheet). 닫아도 편집 중인 값은 그대로 남는다
 * 시트는 닫혀도 내용이 그려져 있어서, 열 때마다 내용을 새로 그려 맨 위(사진 카드)부터 소개 더보기를 접은 채 보여준다
 */

// profile: 저장하기 전 편집 값을 담은 내 프로필 (GET /api/trainer/profile 과 같은 모양), isOpen: 열림 여부, onClose: 닫기
export default function ProfilePreviewSheet({profile, isOpen, onClose}) {
    const titleId = useId();
    // 연 횟수. 내용 상자의 key 로 써서 열 때마다 스크롤과 더보기 펼침을 처음 상태로 되돌린다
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
                <TrainerProfileDetail trainer={profile} isShown={isOpen} isTrainer/>
            </div>
        </BottomSheet>
    );
}
