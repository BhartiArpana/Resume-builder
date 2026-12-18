import {
  setResume,
  setError,
  setLoading,
  setAllResume,
} from "../slice/resume.slice";
import {
  createResume,
  getResume,
  updateResume,
  getAllResume,
} from "../services/resume.api";
import { useDispatch } from "react-redux";
import axios from "axios";
import { IResume } from "@/types/resume.types";

export const useResume = () => {
  const dispatch = useDispatch();

  const handleCreateResume = async () => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      const data = await createResume();
      dispatch(setResume(data.data));
      return data.data;
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
      dispatch(setError(message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetResume = async (resumeId: string) => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      const data = await getResume(resumeId);
      dispatch(setResume(data.data.resume));
      return data.data;
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
      dispatch(setError(message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleUpdateResume = async (
    resumeId: string,
    body: Partial<IResume>,
  ) => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      const data = await updateResume(resumeId, body);
      dispatch(setResume(data.data));
      return data.data;
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
      dispatch(setError(message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetAllResume = async () => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      const data = await getAllResume();
      dispatch(setAllResume(data.data.resume));
      // console.log(data.data.resume)
      return data.data.resume;
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
      dispatch(setError(message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    handleCreateResume,
    handleGetResume,
    handleUpdateResume,
    handleGetAllResume,
  };
};
