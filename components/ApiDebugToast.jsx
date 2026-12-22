"use client";
import { Fragment, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { removeApiLog } from "@/app/slices/apiDebugSlice";
import { retryApiRequest } from "@/lib/util/axiosInstance";
import { API_DEBUG_TOAST_DURATION } from "@/lib/util/constants";

/*
 * 스타일은 마리오부킹(mariobooking.co.kr)의 같은 컴포넌트와 값이 같다. 그쪽은 tailwind 클래스로 쓰고
 * 여기는 tailwind 가 없어 계산된 값을 인라인으로 둔다 (--spacing 2px, @theme 색상 기준).
 * 프로젝트 공통 CSS 와 엮지 않으려는 목적도 있어 클래스는 쓰지 않는다.
 * tailwind 의 preflight 가 없으므로 p, dl, dd, pre 의 기본 여백과 button 의 기본 글꼴을 직접 지운다.
 */
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';

/*
 * 글꼴과 글자 크기는 컨테이너에 걸어 상속시키지 않고 글자가 있는 요소마다 붙인다.
 * 전역 CSS 에 `* { font-size; font-family }` 같은 리셋이 있으면 상속값이 그 규칙에 져서
 * params 목록만 16px 고딕으로 튄다 (이 컴포넌트를 쓰는 다른 프로젝트에서 실제로 그랬다).
 */
const TEXT = { fontFamily: MONO_FONT, fontSize: 11, lineHeight: 1.6 };

const BLACK = '#202020';
const WHITE_60 = 'rgba(255, 255, 255, 0.6)';
const WHITE_50 = 'rgba(255, 255, 255, 0.5)';
const WHITE_30 = 'rgba(255, 255, 255, 0.3)';
const WHITE_15 = 'rgba(255, 255, 255, 0.15)';
const GREEN_500 = '#29c36b';
const RED_400 = '#ff2020';
const BLUE_500 = '#0093f5';
const YELLOW_500 = '#f5b400';

const containerStyle = {
    pointerEvents: 'none',
    position: 'fixed',
    right: 16,
    bottom: 16,
    zIndex: 99999,
    display: 'flex',
    maxHeight: '70vh',
    width: 440,
    maxWidth: 'calc(100vw - 32px)',
    flexDirection: 'column-reverse',
    gap: 8,
    overflowY: 'auto',
};

const itemStyle = {
    ...TEXT,
    pointerEvents: 'auto',
    borderRadius: 8,
    background: 'rgba(32, 32, 32, 0.9)',
    padding: '12px 16px',
    color: '#fff',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
};

const headerStyle = { display: 'flex', alignItems: 'flex-start', gap: 8 };
const titleStyle = { ...TEXT, margin: 0, flex: '1 1 0%', wordBreak: 'break-all', color: '#fff' };
const methodStyle = { ...TEXT, fontWeight: 700, color: GREEN_500 };
const buttonsStyle = { display: 'flex', flexShrink: 0, gap: 4 };
const sectionStyle = { marginTop: 6, paddingTop: 6, borderTop: `1px solid ${WHITE_15}` };
const labelStyle = { ...TEXT, margin: 0, color: BLUE_500 };
const gridStyle = { margin: '2px 0 0', display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 12, rowGap: 2 };
const keyStyle = { ...TEXT, wordBreak: 'break-all', color: WHITE_50 };
const valueStyle = { ...TEXT, margin: 0, wordBreak: 'break-all', color: '#fff' };
const preStyle = { ...TEXT, margin: '2px 0 0', maxHeight: 160, overflow: 'auto', whiteSpace: 'pre-wrap', color: '#fff' };

const buttonStyle = {
    ...TEXT,
    flexShrink: 0,
    margin: 0,
    borderRadius: 2,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: WHITE_30,
    padding: '2px 8px',
    background: 'transparent',
    color: WHITE_60,
};

const pinnedButtonStyle = { ...buttonStyle, borderColor: YELLOW_500, background: YELLOW_500, color: BLACK, fontWeight: 700 };
const failedButtonStyle = { ...buttonStyle, borderColor: RED_400, color: RED_400 };
const waitingButtonStyle = { ...buttonStyle, opacity: 0.4 };

/*
 * 로컬 전용 API 호출 토스트(우하단). 요청 인터셉터가 로컬 + 유지 시간 1 이상일 때만 로그를 쌓으므로
 * 개발/운영과 유지 시간 0 에서는 목록이 비어 아무것도 렌더하지 않는다
 */
export default function ApiDebugToast() {
    const logs = useSelector(state => state.apiDebug.logs);

    if (!API_DEBUG_TOAST_DURATION || !logs.length) return null;

    return (
        <div style={containerStyle}>
            {logs.map(log => <ApiDebugToastItem key={log.id} log={log} />)}
        </div>
    );
}

function ApiDebugToastItem({ log }) {
    const dispatch = useDispatch();
    const [pinned, setPinned] = useState(false);
    const [showResponse, setShowResponse] = useState(false);

    // 고정 중에는 타이머를 걸지 않는다 (해제하면 그 시점부터 다시 유지 시간만큼 남는다)
    useEffect(() => {
        if (pinned) return;

        const timer = setTimeout(() => dispatch(removeApiLog(log.id)), API_DEBUG_TOAST_DURATION);
        return () => clearTimeout(timer);
    }, [log.id, pinned]);

    // 응답 없음(네트워크 끊김)도 실패로 본다
    const failed = log.response && (log.response.status === null || log.response.status >= 400);

    const responseButtonStyle = () => {
        if (!log.response) return waitingButtonStyle;
        return failed ? failedButtonStyle : buttonStyle;
    };

    return (
        <div style={itemStyle}>
            <div style={headerStyle}>
                <p style={titleStyle}>
                    <span style={methodStyle}>{log.method}</span> {log.url}
                </p>
                <div style={buttonsStyle}>
                    <button type="button" onClick={() => setShowResponse(!showResponse)} disabled={!log.response} style={responseButtonStyle()}>
                        응답{log.response && ` ${log.response.status ?? '실패'}`}
                    </button>
                    <button type="button" onClick={() => retryApiRequest(log.id)} style={buttonStyle}>
                        재요청
                    </button>
                    <button type="button" onClick={() => setPinned(!pinned)} aria-pressed={pinned} style={pinned ? pinnedButtonStyle : buttonStyle}>
                        고정
                    </button>
                    <button type="button" onClick={() => dispatch(removeApiLog(log.id))} style={buttonStyle}>
                        닫기
                    </button>
                </div>
            </div>
            <ApiDebugToastSection label="params" entries={log.params} />
            <ApiDebugToastSection label="body" entries={log.body} />
            {showResponse && log.response && (
                <div style={sectionStyle}>
                    <p style={{ ...labelStyle, color: failed ? RED_400 : BLUE_500 }}>
                        응답 {log.response.status ?? '실패'} ({log.response.duration}ms)
                    </p>
                    {log.response.body && <pre style={preStyle}>{log.response.body}</pre>}
                </div>
            )}
        </div>
    );
}

// 키/값을 두 열로 정렬해 스캔하기 쉽게 뿌린다 (키가 없는 요청은 섹션 자체를 내지 않는다)
function ApiDebugToastSection({ label, entries }) {
    if (!entries) return null;

    return (
        <div style={sectionStyle}>
            <p style={labelStyle}>{label}</p>
            <dl style={gridStyle}>
                {entries.map(entry => (
                    <Fragment key={entry.key}>
                        <dt style={keyStyle}>{entry.key}</dt>
                        <dd style={valueStyle}>{entry.value}</dd>
                    </Fragment>
                ))}
            </dl>
        </div>
    );
}
