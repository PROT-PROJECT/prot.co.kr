'use client';

import {useState} from "react";
import SettingsContractModal from "@/components/owner/SettingsContractModal";

export default function SettingsContractButton({className}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button type="button" aria-haspopup="dialog" onClick={() => setIsOpen(true)} className={`${className} cursor-pointer`}>상품별 전자계약</button>
            <SettingsContractModal isOpen={isOpen} onClose={() => setIsOpen(false)}/>
        </>
    );
}
