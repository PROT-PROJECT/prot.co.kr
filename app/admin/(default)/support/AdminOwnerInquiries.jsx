'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {AdminCard, bodySmallClassName, casePrimaryButtonClassName} from "@/components/admin/AdminCaseParts";
import {borderColorClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import axiosInstance from "@/lib/util/axiosInstance";

// 대표가 대표 고객센터에서 보낸 문의에 답한다 (답하지 않은 문의가 위에 온다). Spring 에만 있다
const url = '/api/admin/support-inquiries';

function Inquiry({item}) {
    const queryClient = useQueryClient();
    const [answer, setAnswer] = useState(item.answer ?? '');
    const answerMutation = useMutation({
        mutationFn: () => axiosInstance.patch(`${url}/${item.id}/answer`, {answer}),
        onSuccess: () => queryClient.invalidateQueries({queryKey: [url]}),
    });

    return (
        <details className={`border-b py-[12px] ${borderColorClassName}`}>
            <summary className={`cursor-pointer ${bodySmallClassName} ${primaryTextClassName}`}>
                <b>[{item.answered_at ? '답변 완료' : '접수'}] {item.title}</b>
                <span className={`ml-[8px] ${secondaryTextClassName}`}>{item.center_name} · {item.owner_name} {item.owner_contact} · {item.type_label} · {item.created_at}</span>
            </summary>
            <p className={`mt-[10px] break-words whitespace-pre-wrap ${bodySmallClassName} ${primaryTextClassName}`}>{item.content}</p>
            <textarea aria-label="답변" rows={4} maxLength={2000} value={answer} onChange={event => setAnswer(event.target.value)} className={`mt-[10px] w-full rounded-[12px] border bg-transparent p-[12px] ${bodySmallClassName} ${borderColorClassName} ${primaryTextClassName}`}/>
            <button type="button" disabled={answerMutation.isPending || answer.trim() === ''} onClick={() => answerMutation.mutate()} className={`mt-[8px] ${casePrimaryButtonClassName}`}>답변 저장</button>
        </details>
    );
}

export default function AdminOwnerInquiries() {
    const {data, isError} = useQuery({
        queryKey: [url],
        queryFn: () => axiosInstance.get(url, {skipErrorPage: true, skipAlert: true}).then(response => response.data.data),
        retry: false,
    });

    return (
        <AdminCard title="대표 문의" description="대표 고객센터에서 보낸 문의입니다." className="mt-[20px] p-[24px]! pt-[22px]!">
            {isError && <p role="alert" className={`mt-[12px] ${bodySmallClassName} ${secondaryTextClassName}`}>문의를 불러오지 못했어요.</p>}
            {data?.length === 0 && <p className={`mt-[12px] ${bodySmallClassName} ${secondaryTextClassName}`}>받은 문의가 없어요.</p>}
            {data?.map(item => <Inquiry key={item.id} item={item}/>)}
        </AdminCard>
    );
}
