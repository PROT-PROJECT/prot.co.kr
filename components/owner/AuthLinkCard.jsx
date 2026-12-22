import Link from "next/link";
import Img from "@/components/Img";
import {bodySmallClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 로그인 화면 아래 회색 링크 줄 (로그인의 가입하기, 비밀번호 찾기의 로그인으로 돌아가기). Figma 로그인 · 헬스장 코드(1:14445)
// 왼쪽 건물 아이콘과 안내 글, 오른쪽 굵은 이동 글자. 글자는 줄 가운데보다 0.66px 위에 있다
// 안내 글이 길면 말줄임하고 이동 글자는 줄이지 않는다
// href: 갈 곳, text: 안내 글, actionText: 이동 글자, className: 위 간격
export default function AuthLinkCard({href, text, actionText, className = ''}) {
    return (
        <Link href={href} className={`flex h-[46px] items-center rounded-[12px] bg-[var(--prot-color-surface-canvas)] pr-[8.62px] pl-[14px] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
            <Img className="size-[18px] flex-none" src="/images/owner-auth/icon_building.svg" width={18} height={18} alt=""/>
            <span className={`mb-[1.32px] ml-[10px] min-w-0 flex-1 truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{text}</span>
            <span className={`mb-[1.32px] ml-[8px] flex-none font-bold whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}>{actionText}</span>
        </Link>
    );
}
