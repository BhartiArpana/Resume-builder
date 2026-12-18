import axios from "axios";
import { GenerateWorkExperienceDescriptionBody,GenerateProjectDescriptionBody,GenerateSkillsBody,GenerateAtsScoreBody,GenerateContentBody,GenerateSummaryBody } from "@/types/ai-types";

const api = axios.create({
    baseURL:'http://localhost:3000',
    withCredentials:true
})

export const generateExperienceDescriptionApi = async(body:GenerateWorkExperienceDescriptionBody)=>{
   const response = await api.post('/api/ai/generate-experience-description',body)
   return response.data   
}

export const generateProjectDescriptionApi = async(body:GenerateProjectDescriptionBody)=>{
    const response = await api.post('/api/ai/generate-project-description',body)
    return response.data
}

export const generateSkillsApi = async(body:GenerateSkillsBody)=>{
    const response = await api.post('/api/ai/generate-skills',body)
    return response.data
}

export const generateSummaryApi = async(body:GenerateSummaryBody)=>{
    const response = await api.post('/api/ai/generate-summary',body)
    return response.data
}

export const improveContentApi  = async(body:GenerateContentBody)=>{
    const response = await api.post('/api/ai/improve-content',body)
    return response.data
}

export const atsScoreApi = async(body:GenerateAtsScoreBody)=>{
    const response = await api.post('/api/ai/improve-Content',body)
    return response.data
}