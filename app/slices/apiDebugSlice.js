import { createSlice } from '@reduxjs/toolkit';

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
