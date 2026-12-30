import TrainerCodeForm from "@/components/user/TrainerCodeForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";

// 회원앱 트레이너 추가(트레이너에게 받은 개인 코드 입력). Figma 트레이너 등록_회원(1:4343), 다크(31:22614) 390x844, 문구는 13 휴대폰 인증과 트레이너 연결 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 코드 입력칸과 트레이너 등록하기 버튼은 TrainerCodeForm 이 그린다
// 트레이너 탭 오른쪽 위 사람 더하기와 마이 트레이너 빈 화면의 버튼으로 들어온다. 뒤로가기는 기록이 있을 때만 이전 화면으로 돌아간다
export default function Page() {
    return (
        // 아래 고정 버튼 띠(90px)에 입력칸이 가리지 않게 띠 높이만큼 비운다
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="트레이너 추가하기"/>

            <main>
                <SignUpStepTitle description="트레이너에게 받은 5자리 코드를 입력해 주세요.">
                    트레이너 코드를<br/>
                    입력해 주세요
                </SignUpStepTitle>

                <TrainerCodeForm/>
            </main>
        </div>
    );
}
