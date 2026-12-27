import {formatKoreanDate} from "@/lib/util/utils";

// 휴회를 확정하기 전에 보여 주는 만료일 변경과 취소될 수업 (회원 신청, 대표 승인·직접 등록)
export default function PausePreview({preview, className = ''}) {
    if (preview.rejected_message) return <p role="alert" className={`font-semibold text-[#E25241] ${className}`}>{preview.rejected_message}</p>;

    return (
        <div className={`flex flex-col gap-[6px] ${className}`}>
            <p className="font-bold">{preview.days}일 휴회</p>
            {preview.tickets.map(ticket => (
                <p key={`${ticket.kind}-${ticket.id}`}>{ticket.name}: {formatKoreanDate(ticket.ended_on)} → {formatKoreanDate(ticket.new_ended_on)}</p>
            ))}
            <p className="mt-[6px] font-bold">취소될 PT 예약 {preview.cancellations.length}건</p>
            {preview.cancellations.map(row => (
                <p key={row.scheduled_started_at}>{formatKoreanDate(row.scheduled_started_at)} {row.scheduled_started_at.slice(11, 16)} · {row.trainer_name}</p>
            ))}
        </div>
    );
}
