import {badgeTones, captionClassName} from "@/components/owner/ownerClassNames";

// 앱을 탈퇴한 회원, 트레이너 표시. 회원 관리 표의 회원 정보 요청 칸('연동필요' 자리)과 트레이너 관리 표의 상태 칸(소속 상태 뱃지 오른쪽)에 둔다
// 탈퇴해도 명부 행, 소속 행과 회원권은 남아서 회원 상태, 소속 상태는 그대로 두고 앱 계정 상태만 알린다 (사용자 지시 12-11, 정해야할것 확정된 것 16-9)
// Figma 에 없어 회원 관리 표 '연동필요' 뱃지 모양(높이 24px, 모서리 6px, 양옆 8px, Caption Bold)에 휴면 상태 뱃지의 회색(badgeTones.inactive)을 칠한다
// className: 표 칸 안 자리
export default function AppWithdrawnBadge({className = ''}) {
    return (
        <span className={`flex h-[24px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-6,6px)] px-[8px] font-bold whitespace-nowrap ${captionClassName} ${badgeTones.inactive.className} ${className}`}>
            앱 탈퇴
        </span>
    );
}
