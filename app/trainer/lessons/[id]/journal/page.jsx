import TrainerLessonJournal from "@/components/trainer/TrainerLessonJournal";

// 트레이너앱 수업일지 확인. Figma 수업일지확인(1:12048, 제목 PT 상세 내역), 다크(31:28208) 390x844 기준
// 좌표는 상태바(44px) 아래 본문(y 47) 기준이다. 화면 값과 이동은 수업 API 로 TrainerLessonJournal 이 그린다
// 회원앱 수업일지확인(1:6274)과 위 카드(회원 이름 Content 105 / 트레이너 Schedule 62), 운동 카드(아이콘 없는 Exercise 90 / 아이콘 있는 Exercise 23)가 달라 화면은 따로 그리고,
// 같은 Figma 부품인 날짜 줄(PtSessionInfo), 트레이너 코멘트 상자(TrainerCommentBox), 오늘 총평 카드(PtReviewCard)를 같이 쓴다
// 회원 상세의 PT 내역 카드, 수업일지 작성완료에서 들어온다
export default async function Page(props) {
    const params = await props.params;
    return <TrainerLessonJournal lessonId={params.id}/>;
}
