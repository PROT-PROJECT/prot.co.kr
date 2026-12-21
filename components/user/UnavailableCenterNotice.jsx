'use client';

import Link from "next/link";
import useAuth from "@/hooks/useAuth";
import useLogoutMutation from "@/hooks/useLogoutMutation";
import {WITHDRAW_PATH} from "@/lib/util/constants";

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const actionClassName = `relative cursor-pointer font-semibold whitespace-nowrap underline underline-offset-2 before:absolute before:inset-x-0 before:-inset-y-[12px] disabled:cursor-default ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;

export default function UnavailableCenterNotice({className = ''}) {
    const {user, isAuthenticated} = useAuth();
    const logoutMutation = useLogoutMutation();

    if (!isAuthenticated || !user.unavailable_center) return null;

    return (
        <section aria-label="헬스장 이용 종료 안내" className={`rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-supporting-fff8f7)] px-[16px] py-[14px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}>
            <p className={`font-semibold break-keep wrap-anywhere ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                {user.unavailable_center.name}의 PROT 이용이 종료되었어요. 다른 헬스장을 선택해주세요.
            </p>
            <div className="mt-[10px] flex gap-[16px]">
                <button type="button" onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending || logoutMutation.isSuccess} className={actionClassName}>로그아웃</button>
                <Link href={WITHDRAW_PATH} className={actionClassName}>회원 탈퇴</Link>
            </div>
        </section>
    );
}
