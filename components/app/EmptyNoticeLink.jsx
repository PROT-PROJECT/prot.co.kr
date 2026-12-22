import Link from "next/link";
import Img from "@/components/Img";
import EmptyNotice from "@/components/app/EmptyNotice";

// 빈 목록 안내 아래에 두는 이동 링크. 트레이너앱 홈 오늘의 일정 안내의 링크(일정 바로가기, 회원 추가하기, 헬스장 추가하기)가 이 모양이다
// 목록이 비었을 때 다음에 할 일(헬스장 추가, 트레이너 찾기, 문의하기)로 보낸다 (홈 밖의 자리는 Figma 에 없음, 사용자 지시 12-11). 회원앱, 트레이너앱이 같이 쓴다
// href: 갈 화면, className: 바깥 여백, children: 링크 글자
export default function EmptyNoticeLink({href, className = '', children}) {
    return (
        // 화살표는 밝은, 다크 시안 모두 #F54336 이다
        <Link href={href} className={`relative flex cursor-pointer items-center gap-[3px] touch-target ${className}`}>
            <span className="text-center font-semibold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">{children}</span>
            <Img className="flex-none" src="/images/app-common/icon_chevron_right_brand.svg" width={18} height={18} alt=""/>
        </Link>
    );
}

// 빈 목록 안내 한 줄(EmptyNotice)과 그 아래 이동 링크 묶음. 간격은 홈 오늘의 일정 안내와 같은 16px 다
// notice: 안내 글자, href: 갈 화면, linkLabel: 링크 글자, className: 바깥 여백, isCentered: 안내와 링크를 가운데에 둘지 (기본은 왼쪽 정렬)
export function EmptyNoticeWithLink({notice, href, linkLabel, className = '', isCentered = false}) {
    return (
        <div className={`flex flex-col gap-[16px] ${isCentered ? 'items-center text-center' : 'items-start'} ${className}`}>
            <EmptyNotice>{notice}</EmptyNotice>
            <EmptyNoticeLink href={href}>{linkLabel}</EmptyNoticeLink>
        </div>
    );
}
