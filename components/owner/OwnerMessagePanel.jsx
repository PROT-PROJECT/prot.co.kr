'use client';

import {useId, useRef, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import SidePanel from "@/components/owner/SidePanel";
import OwnerPanelHeader from "@/components/owner/OwnerPanelHeader";
import {bodySmallClassName, dialogTitleClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {MESSAGE_MAX_LENGTH} from "@/lib/util/constants";

export default function OwnerMessagePanel({isOpen, onClose, title, subtitle, quickReplies, scrollRef, onSendText, onSendFile, isSendDisabled, sendBlockedText, children}) {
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

    const handleKeyDown = (event) => {
        if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
        event.preventDefault();
        submitMessage();
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        event.target.value = '';
        if (!file) return;
        onSendFile(file);
    };

    return (
        <SidePanel
            isOpen={isOpen}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="w-[439.94px] bg-[var(--prot-color-supporting-fcfcfc)] drop-shadow-[-14.365px_0px_23.941px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <div className="flex h-full flex-col">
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

                <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-[16.99px] pb-[16.99px]">
                    {children}
                </div>

                {quickReplies}

                <div className="h-[85.134px] flex-none bg-[var(--prot-color-supporting-f4f6fb)] pt-[11.994px] pr-[17.99px] pl-[18.003px] dark:bg-[var(--prot-dark-background-secondary)]">
                    <div className="flex h-[55.136px] items-start rounded-[16.759px] border-[1.197px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] pr-[9.38px] pl-[14.8px] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <input ref={fileInputRef} type="file" onChange={handleFileChange} className="hidden"/>
                        <button type="button" aria-label="첨부" onClick={() => fileInputRef.current.click()} disabled={isSendDisabled} className="mt-[16.082px] block size-[20.003px] flex-none cursor-pointer disabled:cursor-default disabled:opacity-40">
                            <ThemeImg className="size-[20.003px]" src="/images/owner-users/icon_attach.svg" darkSrc="/images/owner-users/icon_attach_dark.svg" width={20} height={20} alt=""/>
                        </button>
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
                        <button type="button" aria-label="보내기" onClick={submitMessage} disabled={isTextEmpty || isSendDisabled} className="mt-[7.374px] ml-[13.572px] flex size-[37.994px] flex-none cursor-pointer items-center justify-center rounded-[11.97px] bg-[var(--prot-color-brand-primary)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)]">
                            <ThemeImg className="size-[17.992px] -rotate-90" src="/images/owner-users/icon_send.svg" darkSrc="/images/owner-users/icon_send_dark.svg" width={18} height={18} alt=""/>
                        </button>
                    </div>
                </div>
            </div>
        </SidePanel>
    );
}
