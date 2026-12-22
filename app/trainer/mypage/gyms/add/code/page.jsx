import {redirect} from "next/navigation";
import GymCodeForm from "@/components/trainer/GymCodeForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import {TRAINER_GYM_ADD_PATH} from "@/lib/util/constants";

// 트레이너앱 헬스장 추가(고른 센터의 초대 코드 입력). Figma 수정본 헬스장 추가 · 코드 입력(1:8987), 다크(31:31562) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 머리줄, 큰 제목, 코드 입력칸은 회원앱 트레이너 등록(1:4343)과 같은 Figma 묶음이라 같은 부품을 쓴다
// 큰 제목, 고른 센터 이름이 든 안내 문구, 코드 입력칸과 센터 찾기, 센터에 등록 버튼은 GymCodeForm 이 그린다
// 센터를 먼저 고르고 그 센터의 초대 코드를 넣는다 (사용자 지시 12-07). 헬스장 추가 · 검색(TRAINER_GYM_ADD_PATH)의 초대 코드 입력이 고른 센터를 center_id 로 붙여 이 화면으로 온다
//   고른 센터 없이 주소로 들어오면 센터를 고르는 검색 화면으로 보낸다
// 뒤로가기는 Figma 연결이 없어 이전 화면으로 돌아가고, 기록이 없으면 검색 화면으로 간다
export default async function Page(props) {
    const searchParams = await props.searchParams;
    if (!searchParams.center_id) redirect(TRAINER_GYM_ADD_PATH);

    return (
        // 아래 고정 버튼 띠(90px)에 입력칸이 가리지 않게 띠 높이만큼 비운다
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="헬스장 추가하기" fallbackHref={TRAINER_GYM_ADD_PATH}/>

            <main>
                <GymCodeForm centerId={searchParams.center_id}/>
            </main>
        </div>
    );
}
