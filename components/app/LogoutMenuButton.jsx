'use client';

import {useState} from "react";
import ConfirmModal from "@/components/app/ConfirmModal";
import {StateModal} from "@/components/app/FlowScreen";
import MenuRowContent from "@/components/app/MenuRowContent";
import {menuRowClassName} from "@/components/app/commonClassNames";
import useLogoutMutation from "@/hooks/useLogoutMutation";

// 회원앱 마이(1:5194), 트레이너앱 마이(1:8441) 의 로그아웃 행. 누르면 확인 창을 띄우고, 확인하면 로그아웃해 그 앱 로그인 화면으로 간다 (useLogoutMutation)
// 확인 창 문구와 버튼 모양은 앱마다 시안을 따른다 (트레이너는 세로 버튼)

// guard: 로그아웃할 로그인 ('api' 회원 | 'trainer' 트레이너)
export default function LogoutMenuButton({guard = 'api'}) {
    const logoutMutation = useLogoutMutation(guard, guard === 'trainer' ? {nextPath: '/trainer/sign-in?loggedOut=1'} : undefined);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    // 성공한 뒤에도(isSuccess) 로그인 화면으로 넘어갈 때까지 막는다
    const isDisabled = logoutMutation.isPending || logoutMutation.isSuccess;
    const close = () => setIsConfirmOpen(false);
    const logout = () => {
        if (!isDisabled) logoutMutation.mutate();
    };

    return (
        <>
            <button type="button" aria-haspopup="dialog" onClick={() => setIsConfirmOpen(true)} disabled={isDisabled} className={`${menuRowClassName} disabled:cursor-default`}>
                <MenuRowContent label="로그아웃"/>
            </button>
            {guard === 'trainer' ? (
                <StateModal isOpen={isConfirmOpen} onClose={close} title="로그아웃할까요?" cancelLabel="취소" onCancel={close} confirmLabel="로그아웃" onConfirm={logout} isStacked>다시 이용하려면 로그인이 필요해요.</StateModal>
            ) : (
                <ConfirmModal
                    isOpen={isConfirmOpen}
                    onClose={close}
                    title="로그아웃할까요?"
                    description={'이 기기에서 로그아웃해요.\n저장된 운동 기록은 그대로 남아 있어요.'}
                    confirmLabel="로그아웃"
                    onConfirm={logout}
                    isConfirmDisabled={isDisabled}
                    cancelLabel="취소"
                    onCancel={close}
                    isPlain
                />
            )}
        </>
    );
}
