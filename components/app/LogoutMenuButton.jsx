'use client';

import {useState} from "react";
import ConfirmModal from "@/components/app/ConfirmModal";
import MenuRowContent from "@/components/app/MenuRowContent";
import {menuRowClassName} from "@/components/app/commonClassNames";
import useLogoutMutation from "@/hooks/useLogoutMutation";

// 회원앱 마이(1:5194), 트레이너앱 마이(1:8441) 의 로그아웃 행. 누르면 확인 창을 띄우고, 확인하면 로그아웃해 그 앱 로그인 화면으로 간다 (useLogoutMutation)
// 트레이너 마이의 로그아웃 행은 Figma 에 없어 트레이너 로그인과 같이 만들었다 (정해야할것 16-6)

// guard: 로그아웃할 로그인 ('api' 회원 | 'trainer' 트레이너)
export default function LogoutMenuButton({guard = 'api'}) {
    const logoutMutation = useLogoutMutation(guard);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    // 성공한 뒤에도(isSuccess) 로그인 화면으로 넘어갈 때까지 막는다
    const isDisabled = logoutMutation.isPending || logoutMutation.isSuccess;

    return (
        <>
            <button type="button" aria-haspopup="dialog" onClick={() => setIsConfirmOpen(true)} disabled={isDisabled} className={`${menuRowClassName} disabled:cursor-default`}>
                <MenuRowContent label="로그아웃"/>
            </button>
            <ConfirmModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                title="로그아웃할까요?"
                confirmLabel="로그아웃"
                onConfirm={() => logoutMutation.mutate()}
                isConfirmDisabled={isDisabled}
                cancelLabel="취소"
                onCancel={() => setIsConfirmOpen(false)}
            />
        </>
    );
}
