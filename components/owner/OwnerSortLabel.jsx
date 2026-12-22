import ThemeImg from "@/components/ThemeImg";
import {borderColorClassName, labelSmallClassName, primaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 목록 카드 도구 줄의 정렬 표시 (PROT / Badge Kind=Badge 9). 회원 관리(가입일 ↓), 상담 신청(최신순 ↓)이 같이 쓴다
// Figma 수정본은 Badge 9 글자를 Label small SemiBold(12px)로 바꾸고 높이 36px, 안쪽 여백 14.5px 로 그렸다 (12-10 대조)
// 고르는 정렬 목록이 Figma 에 없고 서버 정렬도 하나뿐이라 Figma 모양 그대로 누를 수 없는 표시로 둔다 (사용자 지시 12-01)
// 공지/이벤트 정렬(Badge 7)은 1.433배 크기라 따로 그린다

// children: 정렬 이름
export default function OwnerSortLabel({children}) {
    return (
        <span className={`flex h-[36px] flex-none items-center justify-center gap-[12px] rounded-[var(--prot-shared-cornerradius-10,10px)] border px-[14.5px] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`}>
            <ThemeImg className="size-[14px] flex-none" src="/images/owner-common/icon_sort.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>
            {children}
        </span>
    );
}
