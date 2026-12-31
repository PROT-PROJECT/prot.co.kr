'use client';

import {useId, useRef, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import SidePanel from "@/components/owner/SidePanel";
import OwnerPanelHeader from "@/components/owner/OwnerPanelHeader";
import {bodySmallClassName, dialogTitleClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {MESSAGE_MAX_LENGTH} from "@/lib/util/constants";

// 대표 웹 메시지 패널 틀. 회원 관리03_메시지(1:15136, 다크 31:35794) 패널에서 머리줄, 대화 칸, 메시지 입력 줄을 떼어 낸 것이다
// 대표 웹 대화 패널(OwnerConversationPanel. 회원과의 대화, 트레이너와의 대화)이 쓴다. 대화 내용과 빠른 답장, 보내기 함수는 그 패널이 넣는다
// 화면 오른쪽 끝에 붙는 높이 960 패널이라 SidePanel 로 띄운다 (MOVE_IN LEFT 0.3초 EASE_OUT, 딤 rgba(0,0,0,0.45), 딤 클릭 NONE)
// 닫는 연결이 Figma 에 없지만 X 는 문구대로 패널을 닫는다 (여는 전환을 거꾸로, SidePanel 이 맡는다)
// Figma 는 대화를 머리줄과 아래 빠른 답장 사이의 안쪽 스크롤로 그렸다. 패널은 띄운 화면이라 그대로 안쪽 스크롤로 둔다
// 보내기: 글은 [보내기] 버튼이나 Enter 로 보낸다 (Shift + Enter 는 줄바꿈. Figma 에 없어 PC 메신저 관례를 따랐다). 글이 비었거나 대화를 받는 동안은 누를 수 없다
//   보낸 메시지는 대화에 바로 생겨서(낙관적 UI) 보내자마자 입력칸을 비우고, 보내는 동안에도 이어서 쓰고 보낼 수 있다
//   첨부(+)는 파일을 고르면 바로 보낸다 (대표는 파일만 보낸다, 정해야할것 12-F). 글은 서버 규칙대로 1000자까지 쓴다

// isOpen: 열림, onClose: 닫기, title: 머리줄 제목(대화 상대)
// subtitle: 제목 아래 작은 글자. 없으면 제목만 공지 미리보기 패널(NoticePreviewPanel) 제목 자리에 둔다
// quickReplies: 메시지 입력 줄 바로 위에 두는 빠른 답장. 없으면 그리지 않는다
// scrollRef: 대화 칸 (안쪽 스크롤. 새 메시지가 오면 쓰는 쪽이 맨 아래로 내린다)
// onSendText(text): 글 보내기, onSendFile(file): 첨부 파일 보내기, isSendDisabled: 보낼 수 없는 동안 (대화를 받는 중, 앱을 탈퇴한 상대)
// sendBlockedText: 보낼 수 없는 상대(앱 탈퇴)일 때 입력칸에 둘 안내. 보낼 수 있으면 null
//   Figma 에 없는 모습이라 회원앱 대화의 차단 안내처럼 입력칸을 막고 안내 문구 자리에 쓴다 (사용자 지시 12-11)
// children: 대화 칸 안 내용 (안쪽 스크롤)
export default function OwnerMessagePanel({isOpen, onClose, title, subtitle, quickReplies, scrollRef, onSendText, onSendFile, isSendDisabled, sendBlockedText, children}) {
    // 패널은 늘 그려져 있어서 다시 열 때(다른 상대와의 대화) 쓰던 메시지를 비운다
    const [messageText, setMessageText] = useState('');
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) setMessageText('');
    }
    const titleId = useId();
    const fileInputRef = useRef(null);
    const isTextEmpty = messageText.trim() === '';

    const submitMessage = () => {
        if (isTextEmpty || isSendDisabled) return;
        onSendText(messageText);
        setMessageText('');
    };

    // 한글 조합 중 Enter 는 글자를 마치는 것이라 보내지 않는다
    const handleKeyDown = (event) => {
        if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
        event.preventDefault();
        submitMessage();
    };

    // 파일을 고르면 바로 보낸다. 같은 파일을 다시 고를 수 있게 고른 값을 비운다
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        event.target.value = '';
        if (!file) return;
        onSendFile(file);
    };

    return (
        <SidePanel
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick={isTextEmpty}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="w-[439.94px] bg-[var(--prot-color-supporting-fcfcfc)] drop-shadow-[-14.365px_0px_23.941px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <div className="flex h-full flex-col">
                {/* 머리줄. 부제가 있으면 이름은 줄 가운데보다 8.8px 위에 있다 */}
                <OwnerPanelHeader onClose={onClose} className="pl-[27px]">
                    {subtitle ? (
                        <div className="mt-[18.14px] flex min-w-0 flex-1 flex-col gap-[3px]">
                            <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>{title}</h2>
                            <p className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{subtitle}</p>
                        </div>
                    ) : (
                        <h2 id={titleId} className={`mt-[26px] min-w-0 flex-1 truncate ${dialogTitleClassName}`}>{title}</h2>
                    )}
                </OwnerPanelHeader>

                {/* 대화 */}
                <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-[16.99px] pb-[16.99px]">
                    {children}
                </div>

                {quickReplies}

                {/* 메시지 입력 줄 (PROT / Input Kind=Input 9). 안쪽 자리는 Figma 값에서 테두리 1.197px 를 뺀다 */}
                <div className="h-[85.134px] flex-none bg-[var(--prot-color-supporting-f4f6fb)] pt-[11.994px] pr-[17.99px] pl-[18.003px] dark:bg-[var(--prot-dark-background-secondary)]">
                    <div className="flex h-[55.136px] items-start rounded-[16.759px] border-[1.197px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] pr-[9.38px] pl-[14.8px] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <input ref={fileInputRef} type="file" onChange={handleFileChange} className="hidden"/>
                        <button type="button" aria-label="첨부" onClick={() => fileInputRef.current.click()} disabled={isSendDisabled} className="mt-[16.082px] block size-[20.003px] flex-none cursor-pointer disabled:cursor-default disabled:opacity-40">
                            <ThemeImg className="size-[20.003px]" src="/images/owner-users/icon_attach.svg" darkSrc="/images/owner-users/icon_attach_dark.svg" width={20} height={20} alt=""/>
                        </button>
                        {/* 보낼 수 없는 상대면 입력칸을 막고 쓰던 글 대신 안내를 보여준다 */}
                        <textarea
                            name="message"
                            value={sendBlockedText === null ? messageText : ''}
                            onChange={event => setMessageText(event.target.value)}
                            onKeyDown={handleKeyDown}
                            readOnly={isSendDisabled}
                            disabled={sendBlockedText !== null}
                            maxLength={MESSAGE_MAX_LENGTH}
                            aria-label="메시지"
                            rows={1}
                            placeholder={sendBlockedText === null ? '메시지를 입력하세요…' : sendBlockedText}
                            className={`mt-[9.082px] ml-[16.997px] h-[34.247px] min-w-0 flex-1 resize-none bg-transparent pt-[5.702px] font-normal outline-none ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] placeholder:text-[color:var(--prot-color-supporting-757575)] dark:text-[color:var(--prot-dark-text-primary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}
                        />
                        {/* 보내기 (PROT / Icon Button Kind=Icon Button 61). 누를 수 없을 때는 Component Disabled 변형대로 불투명도 40% */}
                        <button type="button" aria-label="보내기" onClick={submitMessage} disabled={isTextEmpty || isSendDisabled} className="mt-[7.374px] ml-[13.572px] flex size-[37.994px] flex-none cursor-pointer items-center justify-center rounded-[11.97px] bg-[var(--prot-color-brand-primary)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)]">
                            {/* Figma 오른쪽 화살표 그림을 -90도 돌려 위쪽 화살표로 그린다 */}
                            <ThemeImg className="size-[17.992px] -rotate-90" src="/images/owner-users/icon_send.svg" darkSrc="/images/owner-users/icon_send_dark.svg" width={18} height={18} alt=""/>
                        </button>
                    </div>
                </div>
            </div>
        </SidePanel>
    );
}
