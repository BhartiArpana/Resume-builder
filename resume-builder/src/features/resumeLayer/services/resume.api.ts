import { IResume } from "@/types/resume.types";
import axios from "axios";
import { resolve } from "path";

const api = axios.create({
    baseURL:'http://localhost:3000',
    withCredentials:true
})

export const createResume = async()=>{
     const response = await api.post('/api/resume/create')
     return response.data
}

export const getResume = async(resumeId:string)=>{
     const response = await api.get(`/api/resume/${resumeId}`)
     return response.data
}

export const updateResume = async(resumeId:string,body:Partial<IResume>)=>{
       const response = await api.patch(`api/resume/${resumeId}`,body)
       return response.data
}

export const getAllResume = async()=>{
      const response = await api.get('/api/resume/getUserResume')
      return response.data
}