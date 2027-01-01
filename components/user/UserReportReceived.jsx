'use client';

import {useState} from "react";
import Link from "next/link";
import FlowScreen, {FlowRow, FlowSection, flowAccentClassName, flowPrimaryClassName, flowSubClassName} from "@/components/app/FlowScreen";
import PolicyOverlay from "@/components/app/PolicyOverlay";
import {getReportReceivedText} from "@/enums/types";
import {formatMonthDayOrFullDate, formatTime} from "@/lib/util/utils";

const historyLink = label => <Link href="/mypage/reports" className={flowPrimaryClassName}>{label}</Link>;

// 신고 직후 화면. '신고 / 접수와 최초 확인 안내' (회원 Figma 2186:52003) 와 거기서 여는 '콘텐츠 운영정책 / 신고 처리 안내'
// 후기 신고는 시안이 없어 '신고 대상' 만 바꿔 같은 화면을 쓴다
export default function UserReportReceived({target, reason, reportedAt, onClose}) {
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    const closeGuide = () => setIsGuideOpen(false);

    return (
        <>
            <PolicyOverlay label="신고 접수 완료" onClose={onClose}>
                <FlowScreen
                    title="신고 내역"
                    onBack={onClose}
                    badge="접수 완료"
                    heading="신고를 접수했어요"
                    description={getReportReceivedText(reason)}
                    footer={historyLink('신고 처리 내역 보기')}
                >
                    <FlowSection title="접수 정보">
                        <FlowRow label="신고 대상" value={target}/>
                        <FlowRow label="신고 시각" value={`${formatMonthDayOrFullDate(reportedAt)} ${formatTime(reportedAt)}`}/>
                        <FlowRow label="처리 상태" value="최초 확인 대기" isAccent/>
                    </FlowSection>
                    <FlowSection title="처리 안내">
                        <p className={flowSubClassName}>긴급 신고를 먼저 확인해요. 조사와 조치에는 시간이 더 걸릴 수 있어요. 결과는 별도로 알려드려요.</p>
                        <button type="button" aria-haspopup="dialog" onClick={() => setIsGuideOpen(true)} className={`mt-[8px] ${flowAccentClassName}`}>콘텐츠 운영정책 보기</button>
                    </FlowSection>
                </FlowScreen>
            </PolicyOverlay>
            {isGuideOpen && (
                <PolicyOverlay label="신고 처리 절차" onClose={closeGuide}>
                    <FlowScreen
                        title="콘텐츠 운영정책"
                        onBack={closeGuide}
                        badge="신고 및 조치"
                        heading="신고 처리 절차"
                        description="신고한 내용은 처리에 필요한 범위에서만 확인해요."
                        footer={historyLink('신고 내역 보기')}
                    >
                        <FlowSection title="최초 확인">
                            <p className={flowSubClassName}>일반 신고는 영업일 기준 24시간 이내에 먼저 확인해요. 긴급한 피해가 우려되는 신고를 우선 확인해요.</p>
                        </FlowSection>
                        <FlowSection title="조사와 결과 안내">
                            <p className={flowSubClassName}>최초 확인은 조치 완료와 달라요. 조사 후 필요한 조치를 결정하면 신고 내역과 알림으로 결과를 전해요.</p>
                        </FlowSection>
                        <FlowSection title="재검토 요청">
                            <p className={flowSubClassName}>결과를 안내받은 뒤 7일 안에 한 번, 신고 처리 내역에서 이의를 제기할 수 있어요. 삭제된 후기의 신고는 이의를 제기할 수 없어요.</p>
                        </FlowSection>
                    </FlowScreen>
                </PolicyOverlay>
            )}
        </>
    );
}
