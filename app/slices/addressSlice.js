import {createSlice} from '@reduxjs/toolkit';

const initialState = {
    isOpen: false,
};

const addressSlice = createSlice({
    name: 'address',
    initialState,
    reducers: {
        setIsOpen: (state, action) => {
            state.isOpen = action.payload;
        },
    }
});

export const {setIsOpen} = addressSlice.actions;

export default addressSlice;