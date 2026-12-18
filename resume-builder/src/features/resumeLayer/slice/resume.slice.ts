
import type { IResume } from "@/types/resume.types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ResumeState {
  resume: IResume | null;
  loading: boolean;
  error: string | null;
  allResume:IResume[];
}

const initialState: ResumeState = {
  resume: null,
  loading: false,
  error: null,
  allResume:[]
};

export const resumeSlice = createSlice({
  name: "resume",
  initialState,
  reducers: {
    setResume: (state, action: PayloadAction<IResume | null>) => {
      state.resume = action.payload;
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setAllResume:(state,action:PayloadAction<IResume[]>)=>{
      state.allResume = action.payload
    }
  },
});

export const { setResume, setLoading, setError,setAllResume } = resumeSlice.actions;

export default resumeSlice.reducer;
