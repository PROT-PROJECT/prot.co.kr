'use client';

import OwnerConversationPanel from "@/components/owner/OwnerConversationPanel";
import {labelSmallClassName} from "@/components/owner/ownerClassNames";

const quickReplies = ['결제 안내드릴게요', '방문 감사합니다 🙏', '예약 확인 도와드릴게요', '잠시만 기다려 주세요'];

const quickReplyClassName = `flex h-[32px] flex-none cursor-pointer items-center justify-center rounded-[119.704px] border-[1.197px] px-[6.803px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${labelSmallClassName} text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)]`;

const getSubtitle = (conversation) => (conversation.center_user.pt_ticket === null ? null : `담당 트레이너 ${conversation.center_user.pt_ticket.trainer.name}`);

const getSendBlockedText = (conversation) => (conversation.center_user.user.deleted_at === null ? null : '앱을 탈퇴한 회원에게는 보낼 수 없어요');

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
                <div className="mb-[12px] flex flex-none flex-wrap gap-x-[6px] gap-y-[5px] px-[12px]">
                    {quickReplies.map(reply => (
                        <button type="button" key={reply} onClick={() => onSend(reply)} disabled={isDisabled} className={quickReplyClassName}>{reply}</button>
                    ))}
                </div>
            )}
        />
    );
}
