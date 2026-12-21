'use client';

import {createContext, useContext, useState} from "react";

const SignUpDraftContext = createContext(null);

export const emptyGymInfo = {gymName: '', businessNumber: '', contact: '', verifyCode: '', address: ''};

export default function SignUpDraftProvider({children}) {
    const [gymInfo, setGymInfo] = useState(emptyGymInfo);
    const [verifiedContact, setVerifiedContact] = useState(null);

    const clearDraft = () => {
        setGymInfo(emptyGymInfo);
        setVerifiedContact(null);
    };

    return (
        <SignUpDraftContext.Provider value={{gymInfo, setGymInfo, verifiedContact, setVerifiedContact, clearDraft}}>
            {children}
        </SignUpDraftContext.Provider>
    );
}

export function useSignUpDraft() {
    return useContext(SignUpDraftContext);
}
