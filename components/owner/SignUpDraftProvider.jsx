'use client';

import {createContext, useContext, useState} from "react";

// 센터 가입 중인 입력값. 1단계 헬스장 정보(/owner/sign-up)와 2단계 계정 만들기(/owner/sign-up/account)가 같이 쓴다
// 두 화면은 다른 주소라 화면을 옮기면 각 화면이 처음 상태로 다시 그려진다. 같은 레이아웃(app/owner/sign-up/layout.jsx)에 값을 둬서
// 1단계에서 다음으로를 누를 때 저장한 값으로, 2단계에서 뒤로가기로 돌아온 1단계가 다시 시작하고, 2단계가 1단계 값을 읽을 수 있게 한다
// 1단계에서 확인을 마친 대표자 휴대폰(verifiedContact)도 같이 둬서, 2단계에서 돌아온 1단계가 같은 번호면 인증번호를 다시 확인하지 않는다 (서버가 확인한 인증을 30분 남겨 둔다)
// 2단계 가입 완료로 코드 발급 완료에 갈 때 비운다. 그래서 코드 발급 완료에서 뒤로가기로 1단계에 돌아오면 빈 입력으로 새 가입을 시작한다
// 가입 흐름(/owner/sign-up 아래)을 벗어나거나 새로고침하면 값도 사라진다 (트레이너앱 루틴 추가의 RoutineDraftProvider 와 같은 방식)
const SignUpDraftContext = createContext(null);

// 1단계 헬스장 정보 입력값 (SignUpGymForm 의 칸). 숫자 칸은 숫자만 든 문자열이다
export const emptyGymInfo = {gymName: '', businessNumber: '', openedOn: '', contact: '', verifyCode: '', address: ''};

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

// 센터 가입 화면에서 가입 중인 입력값을 읽고 바꾼다
// gymInfo: 1단계 헬스장 정보, setGymInfo: 1단계 값 저장, verifiedContact: 1단계에서 확인을 마친 대표자 휴대폰, setVerifiedContact: 확인한 번호 저장, clearDraft: 가입을 마치면 비우기
export function useSignUpDraft() {
    return useContext(SignUpDraftContext);
}
