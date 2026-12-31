'use client';

import {showToast} from "@/lib/util/toast";
import ThemeImg from "@/components/ThemeImg";
import {copyToClipboard} from "@/lib/util/utils";
import {bodySmallClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 코드 발급 완료의 헬스장 가입 코드 카드. Figma PROT / Card (Kind=Content 126), 1:14519 의 31:76971, 다크 31:75379
// 밝은 시안의 얇은 흰 선 무늬(투명도 10%)는 Figma 배경 그라데이션 그대로다. 다크 시안은 같은 자리가 바탕색과 같은 단색이라 숨긴다
// 복사는 왼쪽 메뉴의 가입 코드 복사와 같이 코드를 클립보드에 복사한다. 복사 뒤 안내 모습은 Figma 에 없어 넣지 않는다
// 트레이너 관리의 트레이너 초대 모달(Figma 수정본 997:19862)도 같은 카드다. 카드 이름 글자('헬스장 가입 코드')와 그림자, 위 간격만 다르다
// 복사 글자는 Figma 수정본 PROT / Controls (Kind=Copy) 원본대로 LabelSmall SemiBold 12px 다 (12-04)
// code: 헬스장 가입 코드, issuedDate: 발급일 ('2026.05.20' 모양)
// label: 카드 이름 글자 (코드 발급 완료 'HEALTH CLUB JOIN CODE', 트레이너 초대 '헬스장 가입 코드')
// className: 카드 위 간격과 그림자 (코드 발급 완료는 위 32.13px 와 붉은 그림자, 트레이너 초대는 그림자 없음)

const inverseTextClassName = 'text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function SignUpCodeCard({code, issuedDate, label = 'HEALTH CLUB JOIN CODE', className = 'mt-[32.13px] shadow-[0px_12px_28px_0px_rgba(245,67,54,0.3)] dark:shadow-none'}) {
    return (
        <div className={`relative overflow-hidden rounded-[var(--prot-shared-cornerradius-20,20px)] bg-[var(--prot-color-brand-primary)] pt-[21px] pb-[16.67px] pl-[24px] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
            <div className="pointer-events-none absolute inset-0 bg-[image:linear-gradient(180deg,rgba(255,255,255,0.6)_4.1667%,rgba(255,255,255,0)_4.1667%),linear-gradient(90deg,rgba(255,255,255,0.6)_4.1667%,rgba(255,255,255,0)_4.1667%)] opacity-10 dark:hidden"/>
            <p className={`relative font-bold opacity-80 ${bodySmallClassName} ${inverseTextClassName}`}>{label}</p>
            <p className={`relative mt-[9.33px] pr-[24px] text-[length:var(--prot-displaylarge-fontsize)] leading-[var(--prot-displaylarge-lineheight)] font-extrabold ${inverseTextClassName}`}>{code}</p>
            <div className="relative mt-[15.33px] flex items-start justify-between gap-[12px] pr-[24px]">
                <div className="min-w-0">
                    <p className="text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-normal text-[color:var(--prot-color-text-inverse)] opacity-63 dark:text-[#999] dark:opacity-100">발급일</p>
                    <p className={`mt-[3px] font-bold opacity-90 ${bodySmallClassName} ${inverseTextClassName}`}>{issuedDate}</p>
                </div>
                {/* PROT / Controls (Kind=Copy). 발급일 글자보다 1.15px 위에서 시작한다 */}
                <button
                    type="button"
                    aria-label="헬스장 가입 코드 복사"
                    onClick={async () => {
                        if (await copyToClipboard(code)) showToast('헬스장 코드를 복사했습니다.');
                    }}
                    className="-mt-[1.15px] flex h-[38px] w-[73.48px] flex-none cursor-pointer items-center justify-center gap-[4px] rounded-[100px] bg-[var(--prot-color-surface-default-alpha-18)] px-[6.48px] py-[9px] backdrop-blur-[4px] dark:bg-[var(--prot-dark-surface-elevated)]"
                >
                    <ThemeImg className="size-[16px] flex-none" src="/images/owner-nav/icon_copy.svg" darkSrc="/images/owner-nav/icon_copy_dark.svg" width={16} height={16} alt=""/>
                    <span className="text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap text-[color:var(--prot-color-surface-default)] dark:text-[color:var(--prot-dark-text-secondary)]">복사</span>
                </button>
            </div>
        </div>
    );
}
