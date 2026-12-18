import { LoginBody, RegisterBody } from "@/types/user.types";
import axios from "axios";

const api = axios.create({
   baseURL:"http://localhost:3000",
   withCredentials:true
})

export const login = async({email,password}:LoginBody)=>{
      const response = await api.post(`/api/auth/login`,{email,password})
      return response.data
}

export const register = async({name,email,password,mobile}:RegisterBody)=>{
       const response = await api.post(`/api/auth/register`,{name,email,password,mobile})
       return response.data
}

export const getMe = async()=>{
      const response = await api.get('/api/auth/me')
      return response.data
}



