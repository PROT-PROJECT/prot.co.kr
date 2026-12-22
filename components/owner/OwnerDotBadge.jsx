import {captionClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 표의 점이 달린 상태 뱃지 (점 5px 과 Caption 굵은 글자, 모서리 6px, 점과 글자 사이 5px)
// 회원 관리(1:2556) 상태, 결제 내역(1:3427) 상태, 트레이너 관리(1:2972) 상태 칸이 같이 쓴다
// 뱃지 높이, 여백, 점의 세로 자리는 Figma 값이 화면마다 달라(회원, 결제 19.33px 에 점 위 7.17px, 트레이너 24px 에 가운데 정렬) 쓰는 쪽이 정한다. 여백은 세 화면 모두 양옆 8px 로 맞췄다 (회원, 결제는 ownerClassNames 의 tableDotBadgeClassName)
// 공지·이벤트(1:13819) 뱃지는 1.433배로 그려져 크기, 모서리, 점 크기가 달라 따로 그린다 (NoticeBoard)

// label: 글자, tone: 색 {className, dotClassName} (ownerClassNames 의 badgeTones 나 화면에 둔 색)
// className: 뱃지 높이와 여백, dotClassName: 점 자리
export default function OwnerDotBadge({label, tone, className, dotClassName = ''}) {
    return (
        <span className={`flex gap-[5px] rounded-[var(--prot-shared-cornerradius-6,6px)] font-bold whitespace-nowrap ${captionClassName} ${tone.className} ${className}`}>
            <span className={`size-[5px] flex-none rounded-[var(--prot-shared-cornerradius-2-5,2.5px)] ${tone.dotClassName} ${dotClassName}`}/>
            {label}
        </span>
    );
}
