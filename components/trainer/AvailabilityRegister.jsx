'use client';

import {useState} from "react";
import {flushSync} from "react-dom";
import FloatingAddIcon from "@/components/trainer/FloatingAddIcon";
import {floatingButtonBarClassName, floatingButtonClassName} from "@/components/trainer/trainerClassNames";
import AvailabilitySheet from "@/components/trainer/AvailabilitySheet";
import AvailabilityDoneModal from "@/components/trainer/AvailabilityDoneModal";

export default function AvailabilityRegister() {
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [isDoneOpen, setIsDoneOpen] = useState(false);
    const [registeredAvailability, setRegisteredAvailability] = useState(null);

    const showDone = (availability) => {
        setRegisteredAvailability(availability);
        setIsDoneOpen(true);
    };

    const finishRegister = () => {
        flushSync(() => setIsDoneOpen(false));
        setIsSheetOpen(false);
    };

    return (
        <>
            <div className={floatingButtonBarClassName}>
                <button type="button" aria-label="가능시간 등록" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={() => setIsSheetOpen(true)} className={`drop-shadow-[0px_5.053px_6.316px_rgba(245,67,54,0.25)] ${floatingButtonClassName}`}>
                    <FloatingAddIcon/>
                </button>
            </div>
            <AvailabilitySheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} onSubmit={showDone}/>
            <AvailabilityDoneModal isOpen={isDoneOpen} onConfirm={finishRegister} availability={registeredAvailability}/>
        </>
    );
}
