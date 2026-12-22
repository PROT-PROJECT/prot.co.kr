import {EmptyNoticeWithLink} from "@/components/app/EmptyNoticeLink";
import {TRAINER_GYM_ADD_PATH} from "@/lib/util/constants";

// 근무 중인 헬스장이 없는 트레이너에게 목록 자리에 보여 주는 안내와 헬스장 추가하기 링크
// (일정, 전체 일정, 수업 예약 승인, 회원 목록, 회원 상세, 메시지, 소식, PT 상품, 회원 루틴, 지난 수업 기록, 운동추가, 기구 라이브러리, 프로필 편집 소속 센터 시트)
// 수업, 신청, 회원 API 는 지금 센터가 없으면 거절해서 부르지 않고 이 안내를 그린다
// 근무 중인 헬스장이 없는 트레이너의 화면은 Figma 에 없어 안내 한 줄로 그렸고 (사용자 지시 12-01, 확정된 것 트레이너연동-6),
// 홈 안내(TrainerTodaySchedule)처럼 헬스장 추가로 가는 링크를 붙였다 (사용자 지시 12-11). 헬스장 관리는 헬스장 추가하기 버튼이 있어 쓰지 않는다
// className: 바깥 여백, isCentered: 안내와 링크를 가운데에 둘지 (기본은 왼쪽 정렬)
export default function NoCenterNotice({className = '', isCentered = false}) {
    return <EmptyNoticeWithLink notice="근무 중인 헬스장이 없어요" href={TRAINER_GYM_ADD_PATH} linkLabel="헬스장 추가하기" className={className} isCentered={isCentered}/>;
}
