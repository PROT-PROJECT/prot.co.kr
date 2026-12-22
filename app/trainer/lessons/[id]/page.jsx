import LessonProgress from "@/components/trainer/LessonProgress";

// 트레이너앱 수업 진행 중. Figma 수업일지 · 수업 진행 중(1:11577), 다크(31:27935) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 화면 값과 세트 완료, 수업 메모, 일시정지, 수업 종료는 수업 API 로 LessonProgress 가 한다
// 세트 진행 카드 줄과 지금 세트 입력 카드(PROT / Card, Content 11 Selected)는 회원앱 루틴 진행과 같은 Figma 모양이라 같은 부품을 쓴다
// 이동
//   수업종료 → 수업종료확정(1:12125) 모달 (LessonEndBar). 일시정지는 수업 시간을 멈추고 계속하기로 바뀐다 (서버에 남긴다, 정해야할것 확정된 것 08-D)
//   닫기(X)는 Figma 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 그 회원의 회원 상세로 간다
// Figma 는 수업 메모 아래 292px 떨어진 자리(y 821.66)에 수업 일지 (간단) 묶음(1:11582)을 두었다. 위 묶음과 카드 모양이 다르고 크게 떨어져 있어 다른 안으로 보고 넣지 않았다

export default async function Page(props) {
    const params = await props.params;
    return <LessonProgress lessonId={params.id}/>;
}
