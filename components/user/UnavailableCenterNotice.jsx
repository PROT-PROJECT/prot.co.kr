'use client';

import Link from "next/link";
import useAuth from "@/hooks/useAuth";
import useLogoutMutation from "@/hooks/useLogoutMutation";
import {WITHDRAW_PATH} from "@/lib/util/constants";

// 다니던 헬스장의 PROT 이용이 끝난 회원에게 센터 선택(/sign-up/center) 맨 위에 보여주는 안내 (고객 답 12-14, 설계서 17 이용요금.md)
// 센터가 프로티에 내는 이용요금을 결제하지 않거나 해지해 이용이 끝나면 서버가 내 정보의 지금 센터(center_id)를 비우고 그 센터를 unavailable_center 로 준다
//   지금 센터가 없는 회원은 스플래쉬와 CenterGuard 가 센터 선택으로 보내므로 왜 다시 고르는지 여기서 알린다. 가입하며 처음 고르는 회원은 이 값이 없어 그리지 않는다
// 다닐 다른 헬스장이 없는 회원은 마이로 갈 수 없어 로그아웃과 회원 탈퇴를 여기에 둔다
// Figma 에 시안이 없어 기존 앱 부품의 색과 글자로 만든 화면이다 (퍼블리싱 결정.md "Figma 없이 만든 화면")

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// 누르는 영역은 44px 이고 두 버튼이 가까워 옆으로는 넓히지 않는다
const actionClassName = `relative cursor-pointer font-semibold whitespace-nowrap underline underline-offset-2 before:absolute before:inset-x-0 before:-inset-y-[12px] disabled:cursor-default ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;

export default function UnavailableCenterNotice({className = ''}) {
    const {user, isAuthenticated} = useAuth();
    const logoutMutation = useLogoutMutation();

    // 이 값이 생기기 전에 저장된 내 정보에는 unavailable_center 가 없다. 서버 값으로 맞추면 채워진다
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
