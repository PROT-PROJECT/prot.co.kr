import CenterSelectForm from "@/components/app/CenterSelectForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";
import UnavailableCenterNotice from "@/components/user/UnavailableCenterNotice";

// 회원앱 가입 흐름의 센터(헬스장) 선택. Figma 센터 선택(1:4053), 다크(31:21746) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 검색, 내 주변보기, 센터 목록, 계속 버튼은 CenterSelectForm 이 그린다
// 뒤로가기는 Figma 에 연결이 없어서 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 회원가입(1:3717, /sign-up)으로 간다
// 다니던 헬스장의 PROT 이용이 끝나 이 화면으로 온 회원에게는 맨 위에 안내와 로그아웃, 회원 탈퇴를 둔다 (고객 답 12-14, UnavailableCenterNotice)
// 같은 섹션의 센터 선택01(1:4493, 코드 입력), 센터 선택02(1:4539, 근무 중인 헬스장 문구)는 이 화면에서 들어가는 연결이 없어 만들지 않았다
export default function Page() {
    return (
        // Figma 목록은 프레임 아래로 넘쳐서 끝까지 스크롤하면 마지막 카드가 계속 버튼 띠(90px)에 가린다. 띠 높이만큼 비운다
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="헬스장 선택" fallbackHref="/sign-up"/>

            <main>
                <UnavailableCenterNotice className="mt-[18px]"/>
                <SignUpStepTitle description="이름을 검색하거나 내 주변에서 찾아보세요.">
                    어느 헬스장에서<br/>
                    운동 중이신가요?
                </SignUpStepTitle>

                <CenterSelectForm/>
            </main>
        </div>
    );
}
