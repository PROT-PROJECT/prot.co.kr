'use client';

import {useState} from "react";
import ReasonRadioGroup from "@/components/app/ReasonRadioGroup";
import WithdrawActions from "@/components/user/WithdrawActions";
import {FormatWithdrawReason} from "@/enums/types";

// 회원탈퇴(1:5627) 의 탈퇴 사유 카드와 화면 아래 버튼. 고른 사유는 탈퇴 모달의 해지하기가 DELETE /api/users 의 withdraw_reason 으로 보낸다 (16)
// 사유는 하나만 고르고, 고르지 않아도 탈퇴하기를 누를 수 있다. 기타를 골라도 글을 받지 않는다 (정해야할것 16-5)
// 사유 문구는 WithdrawReason 라벨이고 화면 문구와 같다. 이름표(FormatWithdrawReason)에 적힌 순서가 화면 순서다 (16 ENUM)

export default function WithdrawForm() {
    const [withdrawReason, setWithdrawReason] = useState(null);

    return (
        <>
            <ReasonRadioGroup labels={FormatWithdrawReason} value={withdrawReason} onChange={setWithdrawReason} ariaLabel="탈퇴 사유" className="mt-[20px] gap-[12px]" optionClassName="before:-inset-y-[6px]"/>

            <WithdrawActions withdrawReason={withdrawReason}/>
        </>
    );
}
