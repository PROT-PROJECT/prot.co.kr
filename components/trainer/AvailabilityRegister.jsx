'use client';

import {useState} from "react";
import {flushSync} from "react-dom";
import FloatingAddIcon from "@/components/trainer/FloatingAddIcon";
import {floatingButtonBarClassName, floatingButtonClassName} from "@/components/trainer/trainerClassNames";
import AvailabilitySheet from "@/components/trainer/AvailabilitySheet";
import AvailabilityDoneModal from "@/components/trainer/AvailabilityDoneModal";
import useQueryForm from "@/hooks/useQueryForm";
import {formatDate, isDateText} from "@/lib/util/utils";

// 일정 화면 오른쪽 아래 + 버튼(PROT / Icon Button, Kind=Icon Button 42)과 그 버튼이 띄우는 가능시간 등록 바텀시트, 등록 완료 모달
// Figma 는 + 버튼에 연결을 걸지 않았지만 바텀시트 프레임 이름이 "+버튼 후 바텀시트"이고 일정 위에 시트가 뜬 모습(1:10215)이 있어 + 버튼이 띄운다
// 시트의 등록 완료는 Figma 연결대로 시트 위에 등록 완료 모달(12:20559)을 띄운다
// + 버튼 자리는 회원 목록, 회원 루틴과 같은 floatingButtonBarClassName 이다 (Figma 아래 92.11px 를 탭바를 올린 만큼 올림)
export default function AvailabilityRegister() {
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [isDoneOpen, setIsDoneOpen] = useState(false);
    // 등록한 가능시간 (등록 완료 모달이 그린다). 닫는 전환 동안 모달 내용이 남게 지우지 않는다
    const [registeredAvailability, setRegisteredAvailability] = useState(null);
    // 시간표가 보고 있는 주 (TrainerWeekSchedule 의 ?date=)
    const today = formatDate(new Date());
    const {form} = useQueryForm({date: today});
    const viewedDate = isDateText(form.date) ? form.date : today;

    const showDone = (availability) => {
        setRegisteredAvailability(availability);
        setIsDoneOpen(true);
    };

    // 등록 완료 모달의 확인은 등록 흐름이 끝나서 모달과 시트를 함께 닫고 일정으로 돌아간다
    // 둘을 한 번에 닫으면 모달이 초점을 닫히는 시트 안 버튼으로 돌려 초점이 화면에서 빠진다. 모달을 먼저 닫아 초점을 시트로 돌린 뒤 시트를 닫아 + 버튼으로 돌린다
    const finishRegister = () => {
        flushSync(() => setIsDoneOpen(false));
        setIsSheetOpen(false);
    };

    return (
        <>
            <div className={floatingButtonBarClassName}>
                <button type="button" aria-label="가능시간 등록" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={() => setIsSheetOpen(true)} className={`drop-shadow-[0px_5.053px_6.316px_rgba(245,67,54,0.25)] ${floatingButtonClassName}`}>
                    {/* 회원 화면 + 버튼과 같은 그림이다 */}
                    <FloatingAddIcon/>
                </button>
            </div>
            <AvailabilitySheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} onSubmit={showDone} viewedDate={viewedDate}/>
            <AvailabilityDoneModal isOpen={isDoneOpen} onConfirm={finishRegister} availability={registeredAvailability}/>
        </>
    );
}
