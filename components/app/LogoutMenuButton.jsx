'use client';

import MenuRowContent from "@/components/app/MenuRowContent";
import {menuRowClassName} from "@/components/app/commonClassNames";
import useLogoutMutation from "@/hooks/useLogoutMutation";

export default function LogoutMenuButton({guard = 'api'}) {
    const logoutMutation = useLogoutMutation(guard);

    const isDisabled = logoutMutation.isPending || logoutMutation.isSuccess;

    return (
        <button type="button" onClick={() => logoutMutation.mutate()} disabled={isDisabled} className={`${menuRowClassName} disabled:cursor-default`}>
            <MenuRowContent label="로그아웃"/>
        </button>
    );
}
