import { useDispatch } from "react-redux";
import {
  generateSummaryApi,
  generateProjectDescriptionApi,
  generateExperienceDescriptionApi,
  generateSkillsApi,
  atsScoreApi,
  improveContentApi,
} from "../services/ai.api";
import { useState } from "react";
import { GenerateAtsScoreBody, GenerateContentBody, GenerateProjectDescriptionBody, GenerateSkillsBody, GenerateSummaryBody, GenerateWorkExperienceDescriptionBody } from "@/types/ai-types";
import axios from "axios";

export const useAI = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateSummary = async (body: GenerateSummaryBody) => {
    try {
        setLoading(true)
        setError(null)
        const data = await generateSummaryApi(body)
        return data.data
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
        setError(message)
    }finally{
        setLoading(false)
    }
  };

  const handleGenerateProjectdescription = async (body: GenerateProjectDescriptionBody) => {
    try {
        setLoading(true)
        setError(null)
        const data = await generateProjectDescriptionApi(body)
        return data.data
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
        setError(message)
    }finally{
        setLoading(false)
    }
  };

  const handleGenerateExperienceDescription = async (body: GenerateWorkExperienceDescriptionBody) => {
    try {
        setLoading(true)
        setError(null)
        const data = await generateExperienceDescriptionApi(body)
        return data.data
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
        setError(message)
    }finally{
        setLoading(false)
    }
  };

  const handleGenerateSkills = async (body: GenerateSkillsBody) => {
    try {
        setLoading(true)
        setError(null)
        const data = await generateSkillsApi(body)
        return data.data
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
        setError(message)
    }finally{
        setLoading(false)
    }
  };

  const handleAtsScore = async (body: GenerateAtsScoreBody) => {
    try {
        setLoading(true)
        setError(null)
        const data = await atsScoreApi(body)
        return data.data
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
        setError(message)
    }finally{
        setLoading(false)
    }
  };

  const handleImproveContent = async (body: GenerateContentBody) => {
    try {
        setLoading(true)
        setError(null)
        const data = await improveContentApi(body)
        return data.data
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : "Something went wrong!";
        setError(message)
    }finally{
        setLoading(false)
    }
  };

  return {
    handleGenerateExperienceDescription,
    handleGenerateProjectdescription,
    handleGenerateSkills,
    handleGenerateSummary,
    handleAtsScore,
    handleImproveContent,
    loading,error
  }
};
