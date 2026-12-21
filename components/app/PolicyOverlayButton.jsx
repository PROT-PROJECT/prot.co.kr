'use client';

import {useState} from "react";
import PolicyOverlay from "@/components/app/PolicyOverlay";
import {policyLinkButtonClassName} from "@/components/app/commonClassNames";

export default function PolicyOverlayButton({Policy, label, children}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button type="button" aria-haspopup="dialog" onClick={() => setIsOpen(true)} className={policyLinkButtonClassName}>
                {children}
            </button>
            {isOpen && <PolicyOverlay Policy={Policy} label={label} onClose={() => setIsOpen(false)}/>}
        </>
    );
}
