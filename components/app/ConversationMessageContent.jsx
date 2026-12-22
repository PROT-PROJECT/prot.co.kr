'use client';

import Img from "@/components/Img";
import useObjectUrl from "@/hooks/useObjectUrl";
import {MessageType} from "@/enums/types";

// 메시지 대화의 메시지 내용. 글은 말풍선, 사진은 사진, 파일은 파일 이름 말풍선으로 그린다 (회원앱 대화, 트레이너앱 대화, 대표 웹 대화 패널이 같이 쓰고 말풍선 모양만 화면마다 받는다)
// 사진, 파일 메시지 말풍선은 Figma 에 없어(11-21 확인, 회원 메시지 작성 1:6532, 트레이너 회원 대화 상세 1:11183) 사진은 200px 정사각형으로 잘라 말풍선 모서리로 그리고 누르면 원본을 연다
//   파일은 말풍선 안 파일 이름(밑줄)을 누르면 연다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 연동-18 일부, 트레이너연동-20 일부)

// 사진 자리 (200px 정사각형, 말풍선 모서리)
const getPhotoFrameClassName = (photoRoundClassName) => `block size-[200px] flex-none overflow-hidden ${photoRoundClassName}`;

// 파일 이름 말풍선
const getFileBubbleClassName = (bubbleClassName) => `underline wrap-anywhere ${bubbleClassName}`;

// 글 말풍선. 받은 글을 복사할 수 있게 길게 눌러 선택할 수 있다 (AppFrame 은 글자 선택을 막는다)
function TextBubble({body, bubbleClassName}) {
    return <p className={`select-text ${bubbleClassName}`}>{body}</p>;
}

// message: 메시지 한 행, bubbleClassName: 글, 파일 말풍선 모양, photoRoundClassName: 사진 모서리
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

// 보내는 중이거나 보내지 못한 메시지의 내용 (낙관적 UI, useSendConversationMessage). 보낸 메시지와 같은 모양으로 그린다
// 아직 서버 주소가 없어서 고른 사진은 기기의 파일로 미리 보여 주고, 파일은 이름만 그리며 누르는 동작은 없다
// params: 보낸 값 (type 과 body, photo_img, attachment_file), bubbleClassName, photoRoundClassName: ConversationMessageContent 와 같다
export function UnsentMessageContent({params, bubbleClassName, photoRoundClassName}) {
    if (params.type === MessageType.PHOTO) return <UnsentPhoto photo={params.photo_img} photoRoundClassName={photoRoundClassName}/>;

    if (params.type === MessageType.FILE) return <p className={getFileBubbleClassName(bubbleClassName)}>{params.attachment_file.name}</p>;

    return <TextBubble body={params.body} bubbleClassName={bubbleClassName}/>;
}

// 고른 사진 미리보기. 미리보기 주소를 만들기 전(처음 그릴 때)은 같은 크기의 빈 자리다
function UnsentPhoto({photo, photoRoundClassName}) {
    const photoUrl = useObjectUrl(photo);

    return (
        <span className={getPhotoFrameClassName(photoRoundClassName)}>
            {photoUrl !== null && <Img src={photoUrl} alt="사진" className="size-full object-cover"/>}
        </span>
    );
}
