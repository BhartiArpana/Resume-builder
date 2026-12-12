import { setUser, setError, setLoading } from "../slice/auth.slice";
import { login, register } from "../services/auth.api";
import { useDispatch, UseDispatch } from "react-redux";
import { LoginBody, RegisterBody } from "@/types/user.types";
import axios from "axios";

export function useAuth() {
  const dispatch = useDispatch();

  const handleRegister = async ({ name, email, password,mobile }: RegisterBody) => {
    try {
        dispatch(setLoading(true))
        dispatch(setError(null))
        const data = await register({name,email,password,mobile})
        dispatch(setUser(data.data))
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
      dispatch(setError(message));
    }finally {
    dispatch(setLoading(false));
}
  };

  const handleLogin = async ({ email, password }: LoginBody) => {
    try {
        dispatch(setLoading(true))
        dispatch(setError(null))
        const data = await login({email,password})
        dispatch(setUser(data.data))
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
      dispatch(setError(message));
    }finally {
    dispatch(setLoading(false));
}
  };

  return {
    handleLogin,
    handleRegister,
    setLoading,
    setError,
    setUser
  }
}
