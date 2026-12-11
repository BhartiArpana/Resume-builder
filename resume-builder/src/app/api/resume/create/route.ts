import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDb } from "@/lib/mongodb";
import ResumeModel from "@/models/resume.model";
import { ApiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req:NextRequest){
   try{
       await connectDb()
    const userId = await getCurrentUser()

    const resume = await ResumeModel.create({
        user_Id:userId,
        title:'',
        summary:'',
        personalInfo:{},
        workExperience:[],
        projects:[],
        education:[],
        skills:[],
        certifications:[],

    })

    return NextResponse.json<ApiResponse>({
        success:true,
        message:"resume created successfully!",
        data:resume
    },{status:201})

   }catch(error){
    console.log('error in creating resume', error)
    return NextResponse.json<ApiResponse>({
        success:false,
        message:"Something went wrong!",
        error:{error}
    },{status:500})
   }
}