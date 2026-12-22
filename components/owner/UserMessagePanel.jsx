'use client';

import OwnerConversationPanel from "@/components/owner/OwnerConversationPanel";
import {labelSmallClassName} from "@/components/owner/ownerClassNames";

// 회원 관리03_메시지(1:15136, 다크 31:35794). 회원 행의 메시지 아이콘 버튼으로 띄우는 오른쪽 패널
// Figma 연결: 첫 행 메시지 버튼(31:69713) → OVERLAY MANUAL, MOVE_IN LEFT 0.3초 EASE_OUT, 딤 rgba(0,0,0,0.45), 딤 클릭 NONE
//   MANUAL 자리(-296.44, -341.42)를 버튼 자리(1296.25, 341.5)에 더하면 패널 왼쪽 위가 (999.81, 0.09)라 화면 오른쪽 끝에 붙는 높이 960 패널이다. 그래서 SidePanel 로 띄운다
//   같은 버튼이 다른 행에도 있어 모든 행에서 연다
// 대화 열기, 메시지 받기, 보내기와 말풍선은 트레이너와 대화 패널과 같이 쓰는 OwnerConversationPanel 이 맡는다. 여기서는 제목, 부제, 빠른 답장을 넣는다 (설계 12 화면별 API 109)
//   제목은 회원 이름, 부제는 지금 PT 이용권의 트레이너 '담당 트레이너 김민수' 다 (PT 이용권이 없으면 부제 없이 제목만)
//   빠른 답장(결제 안내드릴게요 등 4개)은 누르면 그 글을 바로 보낸다
//   앱과 이어지지 않은 회원(연동필요)은 대화를 열 수 없어 서버 문구가 알림으로 뜨고 패널이 닫힌다 (정해야할것 12-E)
//   앱을 탈퇴한 회원은 대화를 열어 지난 대화를 보여주고, 입력칸과 빠른 답장을 막은 뒤 입력칸에 '앱을 탈퇴한 회원에게는 보낼 수 없어요' 를 둔다 (사용자 지시 12-11)

// 빠른 답장 (Figma 빠른 답장 칩 510:19613). 첫 줄 셋과 둘째 줄 '잠시만 기다려 주세요' 가 한 묶음에서 줄을 바꾼다
const quickReplies = ['결제 안내드릴게요', '방문 감사합니다 🙏', '예약 확인 도와드릴게요', '잠시만 기다려 주세요'];

// 빠른 답장 칩 (PROT / Badge Kind=Secondary, Size=Small). Figma 수정본은 네 칩 모두 같은 Badge 로 글자 Label small SemiBold(12px), 높이 32px, 글자 양옆 테두리 포함 8px 다 (12-10 대조)
// 예전 시안은 글자가 칩 테두리에 붙어 양옆을 6px 띄웠는데(사용자 지시 12-01), 수정본은 글자 양옆이 띄워져 있어 Figma 값을 쓴다
const quickReplyClassName = `flex h-[32px] flex-none cursor-pointer items-center justify-center rounded-[119.704px] border-[1.197px] px-[6.803px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${labelSmallClassName} text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)]`;

// 대화 열기 응답의 회원 명부 행에 지금 PT 이용권과 그 트레이너가 실려 온다
const getSubtitle = (conversation) => (conversation.center_user.pt_ticket === null ? null : `담당 트레이너 ${conversation.center_user.pt_ticket.trainer.name}`);

// 앱을 탈퇴한 회원이면 지난 대화만 보여주고 입력칸을 막는다. 대화 열기 응답의 명부 행에 이어진 회원 계정(탈퇴해도 온다)이 실린다 (사용자 지시 12-11)
const getSendBlockedText = (conversation) => (conversation.center_user.user.deleted_at === null ? null : '앱을 탈퇴한 회원에게는 보낼 수 없어요');

// isOpen: 열림, onClose: 닫기, centerUser: 대화할 회원 (회원 표 행 CenterUser. 처음 열기 전이면 null)
export default function UserMessagePanel({isOpen, onClose, centerUser}) {
    return (
        <OwnerConversationPanel
            isOpen={isOpen}
            onClose={onClose}
            openParams={centerUser === null ? null : {center_user_id: centerUser.id}}
            title={centerUser === null ? '' : centerUser.name}
            getSubtitle={getSubtitle}
            emptyText="아직 주고받은 메시지가 없어요"
            getSendBlockedText={getSendBlockedText}
            renderQuickReplies={({onSend, isDisabled}) => (
                // Figma 수정본은 칩 묶음이 패널 왼쪽 12px 에서 시작하고 칩 사이 가로 6px, 세로 5px 다. Figma 는 묶음을 아래 메시지 입력 줄에 붙여 그렸는데, 입력 줄 안쪽 위 여백(11.994px)만큼 12px 띄운다 (사용자 지시 12-01)
                <div className="mb-[12px] flex flex-none flex-wrap gap-x-[6px] gap-y-[5px] px-[12px]">
                    {quickReplies.map(reply => (
                        <button type="button" key={reply} onClick={() => onSend(reply)} disabled={isDisabled} className={quickReplyClassName}>{reply}</button>
                    ))}
                </div>
            )}
        />
    );
}
