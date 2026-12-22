'use client';

import {useEffect, useId, useState} from "react";
import BottomSheet from "@/components/app/BottomSheet";
import Skeleton from "@/components/app/Skeleton";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import ProfileSheetHeader from "@/components/trainer/ProfileSheetHeader";
import UsageEndedLabel from "@/components/trainer/UsageEndedLabel";
import {primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {saveButtonClassName, sheetDimClassName, sheetPanelClassName} from "@/components/trainer/profileClassNames";

// 트레이너 프로필 편집의 소속센터 바텀시트. Figma 소속센터(1:8968), 다크(31:31240) 390x378.35 기준
// Figma 프로토타입: 프로필 편집의 센터 행이 띄운다. 화면 아래에 붙고(BOTTOM_CENTER) 아래에서 올라온다(MOVE_IN TOP, 0.3초, EASE_OUT)
// 딤은 검정 45% 다. 손잡이, 손잡이 둘레, X 가 닫는다(CLOSE). 딤을 누르거나 아래로 끌어내려도 닫힌다 (BottomSheet)
// 센터 행은 Figma 에 고른 모습(Choice center)과 고르지 않은 모습(Action decorated)이 있어서 눌러 고를 수 있다
// 저장하기는 Figma 연결이 없다. 고른 센터로 지금 센터를 바꾸고(ProfileBasicInfo, PATCH /api/trainer/centers/{center}/select) 성공하면 닫는다. 닫기로 닫으면 바꾸지 않는다
// PROT 이용이 끝난 센터(is_usable 0)는 행 오른쪽에 이용 종료를 적고 고를 수 없다. 서버도 거절한다 (고객 답 12-14, UsageEndedLabel)
// Figma 수정본은 고른 행과 고르지 않은 행 모두 센터명이 Label SemiBold(14px)다
// Figma 도 목록 높이(182.857px)를 고정하고 목록 안을 스크롤한다. 목록은 근무 중인 센터(GET /api/trainer/center-trainers)다

const selectedRowClassName = 'gap-[12px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-brand-subtle-alpha-53)] px-[16px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]';

const otherRowClassName = 'gap-[10px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[12px] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]';

// centerTrainers: 근무 중인 센터 행 목록 (받기 전에는 없다), isLoading: 목록을 받는 중인지, selectedCenterId: 지금 센터 id (없으면 null)
// isOpen: 열림 여부, isSaving: 지금 센터를 바꾸는 중인지, onClose: 닫기, onSave: 저장하기 (고른 센터 id 를 넘긴다)
export default function ProfileCenterSheet({centerTrainers, isLoading, selectedCenterId, isOpen, isSaving, onClose, onSave}) {
    const [draftCenterId, setDraftCenterId] = useState(selectedCenterId);
    const titleId = useId();
    const hasNoCenter = centerTrainers !== undefined && centerTrainers.length === 0;

    // 열 때마다 지금 센터부터 고른 상태로 보여 준다
    useEffect(() => {
        if (isOpen) setDraftCenterId(selectedCenterId);
    }, [isOpen, selectedCenterId]);

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName={sheetDimClassName} labelledBy={titleId} panelClassName={sheetPanelClassName}>
            <ProfileSheetHeader title="소속 센터" titleId={titleId} description="현재 활동 중인 센터를 선택하세요." onClose={onClose}/>

            {/* 센터명은 API 값이라 길면 한 줄로 말줄임한다. 근무 중인 헬스장이 없으면 고를 센터가 없어 안내와 링크만 두고 radiogroup 으로 두지 않는다 */}
            <div role={hasNoCenter ? undefined : 'radiogroup'} aria-labelledby={hasNoCenter ? undefined : titleId} className="mx-[22px] mt-[18.79px] flex h-[182.857px] flex-col gap-[9.992px] overflow-y-auto overscroll-contain">
                {/* 받는 동안 행 자리(54.288px)를 같은 크기로 그린다 */}
                {isLoading && [1, 2].map(rowKey => <Skeleton key={rowKey} className="h-[54.288px] flex-none rounded-[16.568px]"/>)}
                {/* 근무 중인 헬스장이 없으면 다른 트레이너앱 화면과 같은 안내와 헬스장 추가하기 링크를 둔다 (사용자 지시 12-11) */}
                {hasNoCenter && <NoCenterNotice isCentered/>}
                {centerTrainers !== undefined && centerTrainers.map(centerTrainer => centerTrainer.center).map(center => {
                    const isSelected = center.id === draftCenterId;
                    const isUnusable = center.is_usable === 0;

                    return (
                        <button key={center.id} type="button" role="radio" aria-checked={isSelected} disabled={isUnusable} onClick={() => setDraftCenterId(center.id)} className={`flex h-[54.288px] w-full flex-none cursor-pointer items-center rounded-[19.329px] border-[1.381px] text-left disabled:cursor-default ${isSelected ? selectedRowClassName : otherRowClassName}`}>
                            {isSelected ? (
                                <>
                                    <span className="relative size-[21.994px] flex-none rounded-[11.004px] border-[1.381px] border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]">
                                        <span className="absolute top-1/2 left-1/2 size-[11.004px] -translate-x-1/2 -translate-y-1/2 rounded-[5.509px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                                    </span>
                                    <span className={`min-w-0 truncate font-semibold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${primaryTextClassName}`}>{center.name}</span>
                                </>
                            ) : (
                                <>
                                    <span className="size-[16px] flex-none rounded-[100px] border border-[#8a8a8a] dark:border-[#777]"/>
                                    <span className={`min-w-0 flex-1 truncate font-semibold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${secondaryTextClassName}`}>{center.name}</span>
                                    {isUnusable && <UsageEndedLabel/>}
                                </>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="px-[22px] pt-[16px] pb-[21.99px]">
                {/* 고른 센터가 없거나 바꾸는 중이면 누를 수 없다 */}
                <button type="button" onClick={() => onSave(draftCenterId)} disabled={draftCenterId === null || isSaving} className={`w-full disabled:cursor-default disabled:opacity-40 ${saveButtonClassName}`}>저장하기</button>
            </div>
        </BottomSheet>
    );
}
