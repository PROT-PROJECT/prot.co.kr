import { createSlice } from '@reduxjs/toolkit';

// 로컬 전용 API 호출 로그: axiosInstance 의 요청/응답 인터셉터가 쌓고 ApiDebugToast 가 뿌린다
// (운영/개발 환경과 유지 시간 0 에서는 dispatch 자체를 하지 않아 항상 비어 있다)
const initialState = {
    logs: [],
};

const apiDebugSlice = createSlice({
    name: 'apiDebug',
    initialState,
    reducers: {
        addApiLog: (state, action) => {
            state.logs.unshift({ ...action.payload, response: null });
        },
        // 응답 도착 시 같은 id 의 로그에 채운다 (토스트가 이미 사라진 뒤 온 응답은 버린다)
        setApiLogResponse: (state, action) => {
            const log = state.logs.find(log => log.id === action.payload.id);
            if (!log) return;

            log.response = action.payload.response;
        },
        removeApiLog: (state, action) => {
            state.logs = state.logs.filter(log => log.id !== action.payload);
        },
    },
});

export const { addApiLog, setApiLogResponse, removeApiLog } = apiDebugSlice.actions;

export default apiDebugSlice;
