import ThemeImg from "@/components/ThemeImg";
import {primaryTextClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 오른쪽 패널의 뒤로가기 제목 줄. Figma 회원별 정보 및 일지 확인(1:13556) 제목 줄 값이다
// 제목은 뒤로가기(25.02px)와 오른쪽 빈 칸(22.75px) 사이 가운데에 있다. 오른쪽 빈 칸은 Figma 에서 투명한 더보기 아이콘(1:13625) 자리다
// 회원별 정보 패널과, 같은 모양으로 만든 수업일지 패널, 수업 일지 전체 패널, 작성된 루틴 패널이 같이 쓴다

// titleId: 제목 요소 id (패널 aria-labelledby), title: 제목, onBack: 뒤로가기 (패널 닫기)
export default function OwnerPanelTitleRow({titleId, title, onBack}) {
    return (
        <div className="flex h-[26px] items-start justify-between gap-[12px]">
            <button type="button" aria-label="뒤로" onClick={onBack} className="mt-[0.488px] block size-[25.023px] flex-none cursor-pointer">
                <ThemeImg className="size-[25.023px]" src="/images/owner-trainers/icon_back.svg" darkSrc="/images/owner-trainers/icon_back_dark.svg" width={25} height={25} alt=""/>
            </button>
            <h2 id={titleId} className={`font-semibold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{title}</h2>
            <span aria-hidden="true" className="w-[22.748px] flex-none"/>
        </div>
    );
}
