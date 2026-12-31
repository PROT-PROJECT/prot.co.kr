'use client';

import {useEffect} from "react";
import {useRouter} from "next/navigation";
import {useQuery} from "@tanstack/react-query";
import consultationsApi from "@/lib/api/consultationsApi";
import useLessonConfirmationsQuery from "@/hooks/useLessonConfirmationsQuery";
import {BACKGROUND_REQUEST_CONFIG} from "@/lib/util/constants";

// 센터가 상담 결과를 적으면 홈에 왔을 때 결과 화면을 한 번 연다. 열면 서버가 본 시각을 남겨 다시 열지 않는다
// 수업 확인 창이 있으면 그 뒤에 연다. 캐시의 지난 값으로 뒤로가기 뒤에 다시 열지 않게 이 앱을 띄운 동안 연 상담을 기억한다
// 결과 값이 없는 서버 응답이면 아무것도 하지 않는다
// ponytail: 신청한 순서로 최근 30건 안에서만 찾는다. 그보다 오래된 상담의 결과는 목록의 [결과보기]로 본다
const openedIds = new Set();

export default function ConsultationResultPrompt() {
    const router = useRouter();
    const {data: lessons} = useLessonConfirmationsQuery();
    const {data: consultations} = useQuery({
        queryKey: ['consultations', 'latest'],
        queryFn: () => consultationsApi.index({per_page: 30}, BACKGROUND_REQUEST_CONFIG).then(response => response.data.data),
        staleTime: 0,
        retry: false,
    });
    const unseen = consultations?.find(consultation => consultation.result_recorded_at && !consultation.result_viewed_at && !openedIds.has(consultation.id));
    const unseenId = lessons?.length === 0 ? unseen?.id : undefined;

    useEffect(() => {
        if (unseenId === undefined) return;
        openedIds.add(unseenId);
        router.push(`/pt/consult/${unseenId}`);
    }, [unseenId, router]);

    return null;
}
