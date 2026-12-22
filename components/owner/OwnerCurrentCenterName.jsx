'use client';

import Skeleton from "@/components/app/Skeleton";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";

// 글 안에 넣는 대표 지금 센터 이름 (GET /api/owner/center, 왼쪽 메뉴와 같은 쿼리). 상담 신청 화면 제목 아래 문구 등에 쓴다
// 받기 전에는 글자 자리에 줄 안 스켈레톤을 두고, 받지 못하면 이름과 구분 글자를 함께 비운다 (안내는 axiosInstance 가 띄운다)
// separator: 이름 뒤에 잇는 글자 (' '). 이름이 없을 때 문구가 구분 글자로 시작하지 않게 이름과 같이 그린다
export default function OwnerCurrentCenterName({separator = ''}) {
    const {data: center, isLoading} = useOwnerCenterQuery();

    if (isLoading) return <><Skeleton as="span" className="inline-block h-[0.9em] w-[96px] rounded-[4px] align-middle"/>{separator}</>;
    if (center === undefined) return null;

    return `${center.name}${separator}`;
}
