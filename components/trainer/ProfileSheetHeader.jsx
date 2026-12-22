import ThemeImg from "@/components/ThemeImg";
import SheetHandle from "@/components/app/SheetHandle";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {titleClassName} from "@/components/trainer/profileClassNames";

// 프로필 편집 시트(소속센터 1:8968, 경력 1:8949, 자격증 1:8908) 위쪽의 손잡이, 제목, 닫기 X, 안내 문구
// 손잡이, 손잡이 둘레 누르는 영역, X 가 모두 닫기(Figma CLOSE)다
// 공용 손잡이(38x4)는 Figma 손잡이(36x4, #ededed, 다크 #b8b8b8)보다 2px 넓고 색이 조금 다르다. 누르는 영역(64x24, 위 6px)은 Figma 와 같다
// 자격증 시트만 위쪽 요소가 0.35px 아래에 있어서 다른 두 시트 자리로 맞춘다

// title: 시트 제목, titleId: 제목 요소 id (BottomSheet labelledBy), description: 안내 문구, onClose: 닫기
export default function ProfileSheetHeader({title, titleId, description, onClose}) {
    return (
        <>
            <SheetHandle onClose={onClose} className="top-[6px]"/>
            <div className="flex items-start justify-between gap-[12px] px-[22px] pt-[34.29px]">
                <h2 id={titleId} className={`font-extrabold ${titleClassName} ${primaryTextClassName}`}>{title}</h2>
                {/* Figma X 는 22px 상자 가운데에 그린 선이라 선 그림만 받아 가운데에 둔다 */}
                <button type="button" onClick={onClose} aria-label="닫기" className="relative mt-[1.7px] flex size-[21.994px] flex-none cursor-pointer items-center justify-center touch-target">
                    <ThemeImg className="size-[13.013px] max-w-none flex-none" src="/images/trainer-profile/icon_close.svg" darkSrc="/images/trainer-profile/icon_close_dark.svg" width={13} height={13} alt=""/>
                </button>
            </div>
            {/* 자격증 시트의 안내 문구는 Figma 에서 오른쪽 20.99px 까지 와서 한 줄로 들어간다. 그보다 길면 줄바꿈한다 */}
            <p className={`mt-[4.42px] pr-[20.99px] pl-[22px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{description}</p>
        </>
    );
}
