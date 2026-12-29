import BackButton from "@/components/app/BackButton";
import ProfileEditForm from "@/components/trainer/ProfileEditForm";
import {primaryTextClassName} from "@/components/trainer/trainerClassNames";

// 트레이너앱 프로필 편집. Figma 프로필편집(1:8648), 다크(31:31104) 390x844 기준 (밝은 프레임은 그림자까지 434x888 로 찍힌다)
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 들어오는 연결: 마이의 프로필 편집(1:8441). 내 프로필(1:8497)의 뒤로가기 화살표에도 이 화면 연결이 걸려 있다
// 뒤로가기는 Figma 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 연결이 있는 마이로 간다
// Figma 는 제목 줄과 아래 버튼 줄 사이만 안쪽 스크롤로 그렸다. 문서 스크롤로 두고 제목 줄은 위에 붙이고(sticky) 버튼 줄은 아래에 고정한다
// 다크 시안은 화면 바탕이 다른 화면(#141414)보다 밝은 #1c1c1c 다
// 대표 사진, 사진 칸, 기본 정보, 소개와 아래 버튼 줄(미리보기, 저장하기)은 ProfileEditForm 이 내 프로필 API 로 그리고 저장한다

// 위에 붙는 제목 줄 바탕. 지나가는 본문을 가리도록 화면 바탕색을 둔다
const headerBackgroundClassName = 'bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-secondary)]';

export default function Page() {
    return (
        // Figma 스크롤 영역은 아래 버튼 줄(88px) 위 8px 에서 끝난다. 끝까지 스크롤했을 때 같은 자리에 오게 둘을 더해 비운다
        <div className="min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] pb-[96.01px] dark:bg-[var(--prot-dark-background-secondary)]">
            {/* 루트 viewport 가 viewport-fit=cover 라 iOS 에서는 화면 맨 위가 상태바 밑이다. 레이아웃이 비운 위 안전 영역만큼 줄을 위로 올리고 그만큼 안쪽을 비운다 */}
            {/* Figma 뒤로가기 아이콘은 24px 이지만 BackButton 이 22px 이라 아이콘 가운데를 Figma 자리(30, 26)에 맞춘다. 제목은 Figma 에서 가운데보다 1.23px 오른쪽이지만 다른 화면처럼 가운데에 둔다 */}
            <header className={`sticky top-[var(--vv-top,0px)] z-20 -mt-[env(safe-area-inset-top)] grid h-[calc(52px+env(safe-area-inset-top))] grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[env(safe-area-inset-top)] ${headerBackgroundClassName}`}>
                <BackButton fallbackHref="/trainer/mypage" className="mt-[15px]"/>
                <h1 className={`mt-[12.146px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>프로필 편집</h1>
            </header>

            <ProfileEditForm/>
        </div>
    );
}
