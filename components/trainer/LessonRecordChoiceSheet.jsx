'use client';

import TitledBottomSheet from "@/components/trainer/TitledBottomSheet";
import {
    bodySmallClassName,
    primaryTextClassName,
    recordCardClassName,
    recordPrimaryButtonClassName,
    secondaryTextClassName,
} from "@/components/trainer/LessonRecordParts";
import {formatBookingTimeRange, formatMonthDay} from "@/lib/util/utils";

// 시작하지 않은 지난 수업의 진행 여부를 고르는 시트 (Figma 16 지난 수업 · 진행 여부)
// 기한 후 취소는 트레이너가 남길 서버 동작이 없어 누를 수 없다
function ChoiceRow({label, action, description, onClick}) {
    return (
        <button type="button" onClick={onClick} disabled={onClick === undefined} className={`flex w-full cursor-pointer flex-col gap-[6px] text-left disabled:cursor-default disabled:opacity-40 ${recordCardClassName} ${bodySmallClassName}`}>
            <span className="flex w-full items-center justify-between gap-[12px]">
                <span className={`font-medium ${secondaryTextClassName}`}>{label}</span>
                <span className={`font-bold ${primaryTextClassName}`}>{action}</span>
            </span>
            <span className={`font-normal ${secondaryTextClassName}`}>{description}</span>
        </button>
    );
}

export default function LessonRecordChoiceSheet({isOpen, onClose, lesson, onRecord, onNoShow}) {
    const description = `${lesson.center_user.name} 회원 · ${formatMonthDay(lesson.scheduled_started_at)} ${formatBookingTimeRange(lesson)}`;

    return (
        <TitledBottomSheet isOpen={isOpen} onClose={onClose} title="수업 기록" description={description}>
            <div className="flex flex-col gap-[10px] px-[22px] pt-[19px]">
                <ChoiceRow label="진행한 수업" action="일지 작성" description="실제 수업한 시간을 확인하고 기록을 남겨요." onClick={onRecord}/>
                <ChoiceRow label="사전 연락 있음" action="기한 후 취소" description="취소 기한이 지나서 연락을 받았어요."/>
                <ChoiceRow label="사전 연락 없음" action="노쇼 처리" description="연락 없이 수업에 오지 않았어요." onClick={onNoShow}/>
            </div>
            <div className="flex px-[22px] pt-[16px] pb-[22px]">
                <button type="button" onClick={onRecord} className={recordPrimaryButtonClassName}>일지 작성하기</button>
            </div>
        </TitledBottomSheet>
    );
}
