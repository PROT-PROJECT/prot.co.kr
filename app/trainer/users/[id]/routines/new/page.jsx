import {Suspense} from "react";
import RoutineForm from "@/components/trainer/RoutineForm";

// 트레이너앱 회원 일지 작성. Figma 회원루틴추가_트레이너(1:12321), 다크(31:28552)
// 회원 루틴의 + 버튼, 수정하기(?routine={일지 id})에서 들어온다. 화면과 이동은 RoutineForm 에 적었다
// 고친 일지 id 를 주소에서 읽어서 화면을 Suspense 로 감싼다
export default async function Page(props) {
    const params = await props.params;
    return (
        <Suspense fallback={null}>
            <RoutineForm centerUserId={params.id}/>
        </Suspense>
    );
}
