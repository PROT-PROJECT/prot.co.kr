import Skeleton from "@/components/app/Skeleton";

// 칩, 탭 이름 뒤 숫자를 받기 전에 숫자 자리에 두는 스켈레톤 (대시보드 문의, 상담 카드 칩, 문의 패널 미응답 칩, 상담 신청 분류 탭, 회원 관리 상태 탭)
// 이름과 4px 띄우는 것은 칩, 탭 쪽 gap 이다
export default function CountSkeleton() {
    // 버튼 안에 들어가 span 으로 그린다
    return <Skeleton as="span" className="inline-block h-[14px] w-[16px] rounded-[4px]"/>;
}
