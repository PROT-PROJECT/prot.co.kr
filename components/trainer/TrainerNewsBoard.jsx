'use client';

import NewsNoticeBoard from "@/components/app/NewsNoticeBoard";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";

// 트레이너앱 헬스장 소식의 탭과 탭별 내용 (13 화면별 API 74). 회원앱 소식과 같은 NewsNoticeBoard 를 트레이너 소식 API(GET /api/trainer/notices)로 그린다
// 소식 API 는 지금 센터가 없으면 거절해서 근무 중인 헬스장이 없으면 부르지 않고 안내를 그린다. 지금 센터를 서버 값으로 맞추는 동안에는 부르지 않고 목록 자리를 그린다
export default function TrainerNewsBoard() {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();

    if (isChecked && !hasCenter) return <NoCenterNotice className="mt-[24px] px-[20px]"/>;

    return <NewsNoticeBoard variant="trainer" enabled={canLoadCenterData}/>;
}
