'use client';

import NewsSearch from "@/components/app/NewsSearch";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";

// 트레이너앱 헬스장 소식의 검색 아이콘 (NewsSearch, 13 화면별 API 74)
// 소식 API 는 지금 센터가 없으면 거절해서, 근무 중인 헬스장이 없으면 찾을 소식이 없어 아이콘을 그리지 않는다
// className: 아이콘 위 간격
export default function TrainerNewsSearch({className}) {
    const {isChecked, hasCenter} = useTrainerCenterStatus();

    if (isChecked && !hasCenter) return null;

    return <NewsSearch className={className}/>;
}
