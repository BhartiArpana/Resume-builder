import { generateToken } from "@/lib/jwt";
import { connectDb } from "@/lib/mongodb";
import userModel from "@/models/user.model";
import { ApiResponse } from "@/types/api.types";
import { LoginBody } from "@/types/user.types";
import { NextRequest, NextResponse } from "next/server";

export async function post(req:NextRequest){
    try{
         await connectDb()
         let body:LoginBody = await req.json()
         const {email,password} = body
         if(!email || !password){
            return NextResponse.json<ApiResponse>({
                success:false,
                message:"All field required!"
            },{status:400})
         }

         const isExisted = await userModel.findOne({email})

         if(!isExisted){
            return NextResponse.json<ApiResponse>({
                success:false,
                message:"user not found!"
            },{status:404})
         }

         const isMatch = isExisted.comparePassword(password)

         if(!isMatch){
            return NextResponse.json<ApiResponse>({
                success:false,
                message:"Invalid credentials"
            },{status:401})
         }

         const token = generateToken({userId:isExisted._id.toString()})

         const response = NextResponse.json<ApiResponse>({
            success:true,
            message:"User logged in successfully!",
            data:{
                user:{
                    _id:isExisted._id,
                    name:isExisted.name,
                    email:isExisted.email,
                    mobile:isExisted.mobile
                }
            }
         },{status:200})

         response.cookies.set('token',token,{
            httpOnly:true,
            sameSite:'lax',
            maxAge:60*60*1000
         })
         return response

    }catch(error){
       console.log("error in login page",error)
       return NextResponse.json<ApiResponse>({
        success:false,
        message:"Something went wrong!",
        error:{error}
       },{status:500})
    }
}