'use client';

import {useEffect, useRef} from "react";
import {useRouter} from "next/navigation";
import {useQuery} from "@tanstack/react-query";
import consultationsApi from "@/lib/api/consultationsApi";
import useLessonConfirmationsQuery from "@/hooks/useLessonConfirmationsQuery";
import {BACKGROUND_REQUEST_CONFIG} from "@/lib/util/constants";
import {hasOpenOverlay} from "@/lib/util/overlayStack";

// 센터가 상담 결과를 적으면 홈에 왔을 때 결과 화면을 한 번 연다. 열면 서버가 본 시각을 남겨 다시 열지 않는다
// 홈에 들어와 새로 받은 값으로 한 번만 정한다. 캐시의 지난 값(다른 센터, 이미 읽은 결과)이나 앱에 돌아와 다시 받은 값으로는 화면을 옮기지 않는다
// 수업 확인 창이 있으면 그 뒤에 열고, 다른 창이 열려 있으면 이번에는 옮기지 않는다. 결과 값이 없는 서버 응답이면 아무것도 하지 않는다
// ponytail: 신청한 순서로 최근 30건 안에서만 찾는다. 그보다 오래된 상담의 결과는 목록의 [결과보기]로 본다
const openedIds = new Set();

export default function ConsultationResultPrompt() {
    const router = useRouter();
    const decidedRef = useRef(false);
    const {data: lessons} = useLessonConfirmationsQuery();
    const {data: consultations, isFetchedAfterMount, isError} = useQuery({
        queryKey: ['consultations', 'latest'],
        queryFn: () => consultationsApi.index({per_page: 30}, BACKGROUND_REQUEST_CONFIG).then(response => response.data.data),
        staleTime: 0,
        retry: false,
    });

    useEffect(() => {
        if (decidedRef.current || !isFetchedAfterMount || isError || lessons?.length !== 0 || !consultations) return;
        decidedRef.current = true;
        const unseen = consultations.find(consultation => consultation.result_recorded_at && !consultation.result_viewed_at && !openedIds.has(consultation.id));
        if (unseen === undefined || hasOpenOverlay()) return;
        openedIds.add(unseen.id);
        router.push(`/pt/consult/${unseen.id}`);
    }, [consultations, isError, isFetchedAfterMount, lessons, router]);

    return null;
}
