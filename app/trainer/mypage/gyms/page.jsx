import Link from "next/link";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import {boldPrimaryButtonClassName, bottomFadeClassName, fixedBottomClassName, labelLargeClassName} from "@/components/app/commonClassNames";
import TrainerGymList from "@/components/trainer/TrainerGymList";
import {TRAINER_GYM_ADD_PATH} from "@/lib/util/constants";

// 트레이너앱 헬스장 관리(근무 센터 목록). Figma 헬스장 관리 · 근무 센터 목록(1:9175), 다크(31:31750) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 근무 센터 목록과 삭제하기는 TrainerGymList 가 근무 센터 API 로 그린다
// 머리줄은 가입 단계 화면과 같은 모양(뒤로가기, 가운데 제목, 투명한 오른쪽 아이콘 자리)이라 SignUpStepHeader 를 쓴다
// 마이의 헬스장 관리가 이 화면으로 온다. 뒤로가기는 Figma 연결이 없어 이전 화면으로 돌아가고, 기록이 없으면 마이로 간다
// 헬스장 추가하기는 Figma 연결이 98 · 공통 연결 화면의 센터 선택(12:20690, 회원앱 문구)이지만 트레이너용 헬스장 추가의 첫 화면인 헬스장 추가 · 검색(1:9033)으로 간다 (퍼블리싱 결정 트레이너앱.md)
const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function Page() {
    return (
        // 아래 고정 버튼 띠(90px)에 목록이 가리지 않게 띠 높이만큼 비운다
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="헬스장 관리" fallbackHref="/trainer/mypage"/>

            <main>
                <h2 className={`mt-[34px] ml-[8px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>근무중인 헬스장</h2>

                <TrainerGymList/>
            </main>

            {/* Figma 에서 화면 아래 90px 띠(위 14px, 버튼 52px, 아래 24px). 버튼은 양쪽 24px 에 있다 */}
            <div className={`px-[24px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                {/* PROT / Button (Kind=Primary, Size=Large) */}
                <Link href={TRAINER_GYM_ADD_PATH} className={`h-[52px] w-full ${boldPrimaryButtonClassName} ${labelLargeClassName}`}>헬스장 추가하기</Link>
            </div>
        </div>
    );
}
