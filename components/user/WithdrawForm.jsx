'use client';

import {useState} from "react";
import ReasonRadioGroup from "@/components/app/ReasonRadioGroup";
import WithdrawActions from "@/components/user/WithdrawActions";
import {FormatWithdrawReason} from "@/enums/types";

export default function WithdrawForm() {
    const [withdrawReason, setWithdrawReason] = useState(null);

    return (
        <>
            <ReasonRadioGroup labels={FormatWithdrawReason} value={withdrawReason} onChange={setWithdrawReason} ariaLabel="탈퇴 사유" className="mt-[20px] gap-[12px]" optionClassName="before:-inset-y-[6px]"/>

            <WithdrawActions withdrawReason={withdrawReason}/>
        </>
    );
}
