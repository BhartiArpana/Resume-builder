import { configureStore } from "@reduxjs/toolkit";
import authReducer from '../../features/authLayer/slice/auth.slice'
import resumeReducer from '../../features/resumeLayer/slice/resume.slice'

export const store = configureStore({
    reducer:{
        auth:authReducer,
        resume:resumeReducer
    }
})

export type RootState = ReturnType<typeof store.getState>;