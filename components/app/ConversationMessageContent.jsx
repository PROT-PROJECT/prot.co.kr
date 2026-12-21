'use client';

import Img from "@/components/Img";
import useObjectUrl from "@/hooks/useObjectUrl";
import {MessageType} from "@/enums/types";

const getPhotoFrameClassName = (photoRoundClassName) => `block size-[200px] flex-none overflow-hidden ${photoRoundClassName}`;

const getFileBubbleClassName = (bubbleClassName) => `underline wrap-anywhere ${bubbleClassName}`;

function TextBubble({body, bubbleClassName}) {
    return <p className={`select-text ${bubbleClassName}`}>{body}</p>;
}

export default function ConversationMessageContent({message, bubbleClassName, photoRoundClassName}) {
    if (message.type === MessageType.PHOTO) {
        return (
            <a href={message.photo_img.url} target="_blank" rel="noreferrer" className={getPhotoFrameClassName(photoRoundClassName)}>
                <Img src={message.photo_img.url} alt="사진" className="size-full object-cover"/>
            </a>
        );
    }

    if (message.type === MessageType.FILE) {
        return <a href={message.attachment_file.url} target="_blank" rel="noreferrer" className={getFileBubbleClassName(bubbleClassName)}>{message.attachment_file.name}</a>;
    }

    return <TextBubble body={message.body} bubbleClassName={bubbleClassName}/>;
}

export function UnsentMessageContent({params, bubbleClassName, photoRoundClassName}) {
    if (params.type === MessageType.PHOTO) return <UnsentPhoto photo={params.photo_img} photoRoundClassName={photoRoundClassName}/>;

    if (params.type === MessageType.FILE) return <p className={getFileBubbleClassName(bubbleClassName)}>{params.attachment_file.name}</p>;

    return <TextBubble body={params.body} bubbleClassName={bubbleClassName}/>;
}

function UnsentPhoto({photo, photoRoundClassName}) {
    const photoUrl = useObjectUrl(photo);

    return (
        <span className={getPhotoFrameClassName(photoRoundClassName)}>
            {photoUrl !== null && <Img src={photoUrl} alt="사진" className="size-full object-cover"/>}
        </span>
    );
}
