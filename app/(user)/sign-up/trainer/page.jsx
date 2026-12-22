import TrainerCodeForm from "@/components/user/TrainerCodeForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";

// 회원앱 가입 흐름의 트레이너 등록(트레이너가 공유한 헬스장 코드 입력). Figma 트레이너 등록_회원(1:4343), 다크(31:22614) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 코드 입력칸과 트레이너 등록하기 버튼은 TrainerCodeForm 이 그린다
// 회원앱 페이지 어디에서도 이 화면으로 들어오는 Figma 연결이 없어 주소로만 열린다. 뒤로가기는 기록이 있을 때만 이전 화면으로 돌아간다
export default function Page() {
    return (
        // 아래 고정 버튼 띠(90px)에 입력칸이 가리지 않게 띠 높이만큼 비운다
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="트레이너 추가하기"/>

            <main>
                <SignUpStepTitle description="트레이너가 공유한 헬스장 코드를 입력해주세요.">
                    공유받은 코드를<br/>
                    입력해주세요!
                </SignUpStepTitle>

                <TrainerCodeForm/>
            </main>
        </div>
    );
}
