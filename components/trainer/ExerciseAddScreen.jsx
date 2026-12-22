import {Suspense} from "react";
import BackButton from "@/components/app/BackButton";
import ExerciseCenterNotice from "@/components/trainer/ExerciseCenterNotice";
import ExerciseFilter from "@/components/trainer/ExerciseFilter";
import {headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";

// 트레이너앱 운동 추가 화면 틀. Figma 운동추가_트레이너(1:12649), 다크(31:28663) 390x844 기준
// 회원 일지 작성과 지난 수업 일지 작성의 운동 추가가 같이 쓰고, 운동 목록(children)은 각 흐름의 ExercisePicker 다
// 기구 라이브러리(isLibrary)도 Figma 에 화면이 없어 같은 틀에 제목만 바꿔 쓰고, 센터 안내 줄은 두지 않는다 (고객 요청 12-11, 정해야할것 09-A. 안내 줄은 사용자 지시 12-14 로 지움). 목록은 ExerciseLibraryPicker 다
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 센터 이름, 운동 목록은 API 값으로 ExerciseCenterNotice, ExercisePicker 가 그린다
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 fallbackHref(이 화면으로 들어오는 작성 화면)로 간다
// 제목 줄 오른쪽 22px 아이콘(1:12657)은 Figma 에서 투명(opacity 0)이라 넣지 않았다
export default function ExerciseAddScreen({fallbackHref, isLibrary = false, children}) {
    return (
        // 하단 버튼 띠는 화면 아래에 고정된다. Figma 마지막 카드 아래로 프레임 끝까지 107.29px 이 비어 있다
        // 띠가 아이폰 홈 표시줄 자리(safe-area)만큼 높아져서 목록 끝의 + 기구 라이브러리에서 추가 버튼이 띠에 가리지 않게 그만큼 더 비운다
        <div className="pb-[calc(107.29px+env(safe-area-inset-bottom))]">
            {/* 제목은 Figma 에서 화면 가운데에 있다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[12px]">
                <BackButton fallbackHref={fallbackHref} className="mt-[1px]"/>
                <h1 className={`font-bold ${headerTitleClassName} ${primaryTextClassName}`}>{isLibrary ? '기구 라이브러리' : '운동추가'}</h1>
            </header>

            <main className="px-[20px]">
                {/* 검색어, 부위 주소(?word=, ?part=)를 읽는 부분만 따로 기다린다. 정적 렌더에서 화면 전체가 클라이언트 렌더로 넘어가지 않게 한다 */}
                <Suspense fallback={null}>
                    <ExerciseFilter/>
                </Suspense>

                {!isLibrary && <ExerciseCenterNotice/>}

                {/* 목록도 주소의 검색어, 부위를 읽어서 따로 기다린다 */}
                <Suspense fallback={null}>
                    {children}
                </Suspense>
            </main>
        </div>
    );
}
