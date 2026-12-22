import CenterSelectForm from "@/components/app/CenterSelectForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";

// 회원앱 마이의 헬스장 변경(전체 센터에서 고르기). Figma 에 없는 화면이라 가입 흐름의 센터 선택(1:4053), 다크(31:21746)를 그대로 쓴다 (사용자 지시 11-25)
// 마이 헬스장변경 시트(1:5503)의 [다른 헬스장 찾기] 가 이 화면으로 온다. 시트 목록에 없는 헬스장(처음 가는 헬스장, 대표가 미리 등록해 아직 이어지지 않은 헬스장)으로 바꿀 때 쓴다
// 머리줄 제목만 '헬스장 변경' 으로 바꾸고, 큰 제목, 검색, 내 주변보기, 센터 목록, 계속 버튼은 가입 센터 선택과 같다 (CenterSelectForm)
// 계속 버튼은 마이 헬스장 변경의 길찾기(/mypage/center/map)로 간다. 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 마이로 간다
export default function Page() {
    return (
        // Figma 목록은 프레임 아래로 넘쳐서 끝까지 스크롤하면 마지막 카드가 계속 버튼 띠(90px)에 가린다. 띠 높이만큼 비운다
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="헬스장 변경" fallbackHref="/mypage"/>

            <main>
                <SignUpStepTitle description="헬스장을 입력하여 등록하세요.">
                    어느 헬스장에서<br/>
                    운동 중이신가요?
                </SignUpStepTitle>

                <CenterSelectForm variant="userChange"/>
            </main>
        </div>
    );
}
