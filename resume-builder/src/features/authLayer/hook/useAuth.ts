import { setUser, setError, setLoading } from "../slice/auth.slice";
import { login, register, getMe } from "../services/auth.api";
import { useDispatch, UseDispatch } from "react-redux";
import { LoginBody, RegisterBody } from "@/types/user.types";
import axios from "axios";
import { setuid } from "process";

export function useAuth() {
  const dispatch = useDispatch();

  const handleRegister = async ({
    name,
    email,
    password,
    mobile,
  }: RegisterBody) => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      const data = await register({ name, email, password, mobile });
      dispatch(setUser(data.data));
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
      dispatch(setError(message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleLogin = async ({ email, password }: LoginBody) => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      const data = await login({ email, password });
      dispatch(setUser(data.data));
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
      dispatch(setError(message));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleGetMe = async () => {
    try {
      dispatch(setLoading(true))
      dispatch(setError(null))
      const data = await getMe()
      dispatch(setUser(data.data))
      return data.data
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
      dispatch(setUser(null));
    dispatch(setError(null));
    return null;
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    handleLogin,
    handleRegister,
    handleGetMe,
    setLoading,
    setError,
    setUser,
  };
}
