import CenterSelectForm from "@/components/app/CenterSelectForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";

// 트레이너앱 헬스장 추가(센터 검색해서 고르기). Figma 수정본 헬스장 추가 · 검색(1:9033), 다크(31:31608) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 회원앱 가입 센터 선택(1:4053)과 같은 Figma 묶음이고 제목, 문구, 아래 버튼 문구만 달라서 같은 부품을 쓴다
// 헬스장 추가의 첫 화면이다. 센터를 먼저 고르고 그 센터의 초대 코드를 넣는다 (사용자 지시 12-07, 문구 '센터를 선택한 뒤 초대 코드를 입력하세요.')
//   헬스장 관리의 헬스장 추가하기, 트레이너 홈의 헬스장 추가와 헬스장 추가하기, 트레이너 가입 직후가 이 화면으로 온다. Figma 에서 이 화면으로 들어오는 연결은 없다
// 검색, 내 주변보기, 센터 목록(눌러 펼치고 고르기), 초대 코드 입력 버튼은 CenterSelectForm 이 그린다. 초대 코드 입력은 고른 센터를 center_id 로 붙여 코드 입력 화면(/trainer/mypage/gyms/add/code)으로 간다
//   Figma 연결은 길찾기(12:20576)지만 목록 카드에 지도, 주소, 영업시간이 이미 보여서 길찾기를 거치지 않는다 (사용자 지시 12-07)
// 뒤로가기는 Figma 연결이 없어 이전 화면으로 돌아가고, 기록이 없으면 헬스장 관리로 간다
export default function Page() {
    return (
        // Figma 목록은 프레임 아래로 넘쳐서 끝까지 스크롤하면 마지막 카드가 추가 버튼 띠(90px)에 가린다. 띠 높이만큼 비운다
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="헬스장 추가하기" fallbackHref="/trainer/mypage/gyms"/>

            <main>
                <SignUpStepTitle description="센터를 선택한 뒤 초대 코드를 입력하세요.">
                    어느 헬스장에서<br/>
                    근무 중이신가요?
                </SignUpStepTitle>

                <CenterSelectForm variant="trainer"/>
            </main>
        </div>
    );
}
