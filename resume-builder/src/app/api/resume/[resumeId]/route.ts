import { getCurrentUser } from "@/lib/getCurrentUser";
import ResumeModel from "@/models/resume.model";
import { ApiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req:NextRequest,{params}:{params:Promise<{resumeId:string}>}){
    try{

      const user = await getCurrentUser()

      const {resumeId} =await params

      const resume = await ResumeModel.findOne({
        _id:resumeId,
        user_Id:user
      })

      if(!resume){
        return NextResponse.json<ApiResponse>({
            success:false,
            message:'Resume not found!'
        },{status:404})
      }

      return NextResponse.json<ApiResponse>({
        success:true,
        message:"Resume feched successfully!",
        data:{
            resume
        }
      },{status:200})

    }catch(error){
        console.log("Erron in get resume api",error)
        return NextResponse.json<ApiResponse>({
            success:false,
            message:"Something went wrong!"
        },{status:500})
    }
}

export async function PATCH(req:NextRequest,{params}:{params:Promise<{resumeId:string}>}){
    try{

      const user = await getCurrentUser()
      const body = await req.json()
    //  console.log("Received body:", body);
      const {resumeId} =await params

      const updatedResume = await ResumeModel.findOneAndUpdate({
      _id:resumeId,
      user_Id:user
      },{
        $set:body
      },{
        new:true,
        
        runValidators:true
      })

      if(!updatedResume){
        return NextResponse.json<ApiResponse>({
            success:false,
            message:'updatedResume failed to update!'
        },{status:400})
      }

      return NextResponse.json<ApiResponse>({
        success:true,
        message:"resume update successfully!",
        data:{
            updatedResume
        }
      },{status:200})

    }catch(error){
        console.log("Erron in get resume api",error)
        return NextResponse.json<ApiResponse>({
            success:false,
            message:"Something went wrong!"
        },{status:500})
    }
}

