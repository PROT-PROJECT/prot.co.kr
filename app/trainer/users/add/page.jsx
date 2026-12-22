import BackButton from "@/components/app/BackButton";
import TrainerCodeCard from "@/components/trainer/TrainerCodeCard";
import {headerTitleClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";

// 트레이너앱 회원 추가. Figma 회원추가(1:11997), 다크(31:27671) 390x844 기준
// 좌표는 상태바 아래 본문 컨테이너(y 47) 기준이다. 내 코드 카드는 내 정보 API 의 trainer_code 로 TrainerCodeCard 가 그린다
// 들어오는 연결: 회원 목록의 + 버튼(1:11689), 홈 · 등록 회원 없음의 회원 추가하기(1:11494)
// 뒤로가기는 Figma 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 회원 목록으로 간다
// 제목 줄 오른쪽 아이콘(1:12005)은 Figma 에서 투명(opacity 0)이라 넣지 않았다
export default function Page() {
    return (
        // 바탕색, 글자색, 화면 높이는 레이아웃이 정한다
        <div className="pb-[24px]">
            {/* Figma 제목 줄은 22px 높이에 제목(줄 높이 24px)을 세로 가운데에 둔다 */}
            <header className="mx-[20px] mt-[12px] grid grid-cols-[1fr_auto_1fr] grid-rows-[22px] items-center">
                <BackButton fallbackHref="/trainer/users"/>
                <h1 className={`font-bold ${headerTitleClassName} ${primaryTextClassName}`}>회원 추가</h1>
            </header>

            <main className="px-[20px]">
                <h2 className={`mt-[18px] font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>
                    회원을 어떻게<br/>
                    연결할까요?
                </h2>
                <p className={`mt-[6px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>회원이 PROT 앱에서 코치를 매칭하면 자동으로 목록에 추가됩니다.</p>

                <TrainerCodeCard/>
            </main>
        </div>
    );
}
