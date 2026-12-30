import {useEffect} from "react";
import {caseInputClassName, caseLabelClassName} from "@/components/admin/AdminCaseParts";
import {AdminAccessPurpose, FormatAdminAccessPurpose} from "@/enums/types";

// 열람 사유는 한 줄이다 (서버도 줄바꿈을 받지 않는다)
export const toOneLine = value => value.replace(/[\r\n]+/g, ' ');

export function PurposeSelect({id, value, onChange, disabled, className = ''}) {
    return (
        <>
            <label htmlFor={id} className={`${caseLabelClassName} ${className}`}>열람 목적</label>
            <select id={id} value={value} disabled={disabled} onChange={event => onChange(event.target.value)} className={`mt-[8px] ${caseInputClassName}`}>
                <option value="" disabled>선택해 주세요</option>
                {Object.values(AdminAccessPurpose).map(purpose => <option key={purpose} value={purpose}>{FormatAdminAccessPurpose[purpose]}</option>)}
            </select>
        </>
    );
}

// 서버가 준 열람 종료 시각(KST 'Y-m-d H:i:s')이 되면 onExpire 를 부른다. onExpire 는 useCallback 으로 넘긴다
export function useAccessExpiry(until, onExpire) {
    useEffect(() => {
        if (!until) return undefined;
        const delay = new Date(`${until.replace(' ', 'T')}+09:00`).getTime() - Date.now();
        // 브라우저 시계가 빨라 이미 지난 시각이면 서버가 승인으로 주는 쪽을 믿는다
        if (!(delay > 0)) return undefined;
        const timer = setTimeout(onExpire, Math.min(delay, 2 ** 31 - 1));
        return () => clearTimeout(timer);
    }, [until, onExpire]);
}
