"use client";
import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import noticesApi from "@/lib/api/noticesApi";
import trainerNoticesApi from "@/lib/api/trainer/trainerNoticesApi";

// 조회수는 화면 뒤에서 올린다. 실패 안내를 띄우지 않는다 (요청이 너무 잦으면 서버가 429 로 거절한다)
// 사용자가 누른 요청이 아니라서 회원앱 오류 화면(네트워크오류, 다시시도)도 띄우지 않는다
const REQUEST_CONFIG = { skipAlert: true, skipErrorPage: true };

// 조회수를 세는 글의 종류별 API
// 서버 컴포넌트에서도 그릴 수 있게 API 함수 대신 종류 이름으로 받는다 (서버 컴포넌트는 함수를 props 로 넘길 수 없다)
// 글 종류를 더하면 여기에 view 함수가 있는 API 를 더한다
// notices: 회원앱 소식 게시글, trainerNotices: 트레이너앱 헬스장 소식 게시글 (13. 같은 계정은 하루 한 번 센다)
const VIEW_APIS = {
    notices: noticesApi,
    trainerNotices: trainerNoticesApi,
};

// 이 화면을 연 뒤로 조회수 API 를 부른 글 (`종류-번호`). 브라우저 저장소에 두지 않아 새로고침하면 비워진다
const viewedKeys = new Set();

/*
 * 상세 화면이 브라우저에서 열렸을 때 조회수 API 를 한 번 부른다. 화면에는 아무것도 그리지 않는다 (777타이어 사용자 사이트와 같은 방식).
 * 같은 IP 가 그날 이미 본 글이면 서버가 세지 않는다 (백엔드 HasViewCount).
 * 조회수를 상세 조회 API 와 나눈 것은 상세를 서버에서 그리는 화면과 자바스크립트를 실행하지 않는 검색 봇이 조회수를 올리지 않게 하려는 것이다.
 * 상세를 받은 뒤에 따로 올리므로 상세 화면에 보이는 조회수에는 지금 보는 한 번이 들어 있지 않다.
 * 목록 조회 캐시는 무효화하지 않는다 (777타이어와 같음). 무효화하면 상세에서 목록으로 돌아올 때마다 목록을 다시 받는다.
 * GET 에 전체 화면 로딩을 띄우는 프로젝트에서는 그때마다 로딩이 뜬다. 조회수는 목록에 조금 늦게 보여도 되는 값이다.
 * type 은 VIEW_APIS 의 키, id 는 글 번호다
 */
export default function ViewCounter({ type, id }) {
    const { mutate } = useMutation({
        mutationFn: () => VIEW_APIS[type].view(id, REQUEST_CONFIG),
    });

    useEffect(() => {
        // 사이트 안에서 오가며 같은 글을 다시 열면(목록에 갔다 오기, 뒤로 가기) 부르지 않는다. 새로고침하면 다시 부르고, 하루에 한 번만 세는 것은 서버가 거른다
        const viewedKey = `${type}-${id}`;
        if (viewedKeys.has(viewedKey)) return;

        viewedKeys.add(viewedKey);
        mutate();
    }, [type, id, mutate]);

    return null;
}
