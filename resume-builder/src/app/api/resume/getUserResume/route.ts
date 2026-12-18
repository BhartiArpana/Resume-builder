import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectDb } from "@/lib/mongodb";
import ResumeModel from "@/models/resume.model";
import { ApiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req:NextRequest){
       try {
        await connectDb()
         const userId = await getCurrentUser()
         const resume = await ResumeModel.find({
            user_Id:userId
         })

         return NextResponse.json<ApiResponse>({
            success:true,
            message:"Resume fetched!",
            data:{
                resume
            }
         },{status:200})
       } catch (error) {
         console.log("Error in getAllResume api ", error)
         return NextResponse.json<ApiResponse>({
            success:false,
            message:"Something went wrong!"
         },{status:500})
       }
}