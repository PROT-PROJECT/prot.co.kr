import {useTrainerUserSync} from "@/components/trainer/TrainerUserSync";
import useAuth from "@/hooks/useAuth";

/*
 * 트레이너의 저장된 내 정보와 지금 센터가 있는지 (useAuth('trainer') 의 user, 회원앱 useAuth 와 같은 방식)
 * 저장된 값은 로그인할 때 들어가고, 트레이너앱 레이아웃의 TrainerUserSync 가 서버 값(GET /api/trainer/trainers/me)으로 맞춘다
 * 수업 목록, 신청, 회원, 회원 일지(루틴) API 는 지금 센터가 없으면 서버가 '선택한 헬스장이 없습니다.' 로 거절해서 canLoadCenterData 일 때만 부른다 (수업 하나의 상세와 수업일지는 센터 확인을 기다리지 않고 부르고, 서버가 지금 센터의 내 수업인지 본다)
 *   대표가 그 사이 소속을 지웠을 수 있어 서버 값으로 맞춘 뒤에, 맞추는 중이 아닐 때만 부른다
 * isChecked: 이번에 연 뒤 서버 값으로 맞췄는지. 그 전에는 센터가 있는지 모르는 것으로 보고 화면 자리(스켈레톤)를 그린다
 * hasCenter: 지금 센터가 있는지 (isChecked 가 아니면 저장된 값이라 바뀔 수 있다)
 */
export default function useTrainerCenterStatus() {
    const {user, isAuthenticated} = useAuth('trainer');
    const {isChecked, isRefreshing} = useTrainerUserSync();
    const hasCenter = isAuthenticated && user.center_id !== null;
    const isCenterChecked = isAuthenticated && isChecked;

    return {user, isChecked: isCenterChecked, hasCenter, canLoadCenterData: isCenterChecked && hasCenter && !isRefreshing};
}
