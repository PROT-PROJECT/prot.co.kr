'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import CenterDetailSheet from "@/components/app/CenterDetailSheet";

const chevronClassNames = {
    right: 'rotate-180 -scale-y-100',
    down: '-rotate-90 -scale-y-100',
};

const centerNameClassName = 'flex max-w-full min-w-0 items-center gap-[2px]';

function LocationIcon() {
    return <ThemeImg className="flex-none" src="/images/user-home/icon_location.svg" darkSrc="/images/user-home/icon_location_dark.svg" width={10} height={14} alt=""/>;
}

export function CenterChevronIcon({chevronDirection}) {
    return <ThemeImg className={`flex-none ${chevronClassNames[chevronDirection]}`} src="/images/user-home/icon_chevron.svg" darkSrc="/images/user-home/icon_chevron_dark.svg" width={14} height={14} alt=""/>;
}

export default function CenterDetail({chevronDirection = 'right', centerId, centerName}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setIsOpen(true)} className={`relative ${centerNameClassName} cursor-pointer before:absolute before:inset-x-0 before:-top-[8px] before:bottom-0`}>
                <LocationIcon/>
                <span className="min-w-0 truncate font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{centerName}</span>
                <CenterChevronIcon chevronDirection={chevronDirection}/>
            </button>
            <CenterDetailSheet isOpen={isOpen} onClose={() => setIsOpen(false)} centerId={centerId}/>
        </>
    );
}
