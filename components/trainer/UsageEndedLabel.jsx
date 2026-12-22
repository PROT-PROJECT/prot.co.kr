import {captionClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";

// PROT 이용이 끝난 소속 헬스장 옆에 적는 글자 (고객 답 12-14). 센터가 프로티에 내는 이용요금을 결제하지 않거나 해지해 트레이너도 그 센터로 일할 수 없다
// 홈 근무 센터 선택, 프로필 편집 소속센터 시트, 헬스장 관리 목록이 같이 쓴다. 소속 목록(GET /api/trainer/center-trainers)의 center.is_usable 이 0 인 센터다
// Figma 에 시안이 없어 기존 트레이너앱 글자 모양으로 만들었다 (퍼블리싱 결정 트레이너앱.md)
export default function UsageEndedLabel() {
    return <span className={`flex-none font-medium whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>이용 종료</span>;
}
