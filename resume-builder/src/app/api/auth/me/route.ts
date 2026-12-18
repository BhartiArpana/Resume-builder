import { getCurrentUser } from "@/lib/getCurrentUser";
import userModel from "@/models/user.model";
import { ApiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req:NextRequest){
     try {
        
        const userId = await getCurrentUser()
        const user = await userModel.findById(userId)
        return NextResponse.json<ApiResponse>({
            success:true,
            message:'User fetched!',
            data:{
                user
            }
        },{status:200})
     } catch (error) {
        console.log('Error in getMe api',error)
        return NextResponse.json<ApiResponse>({
            success:false,
            message:"Unauthorized or something went wrong"
        },{status:401})
     }
}