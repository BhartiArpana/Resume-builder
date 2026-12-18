import { cookies } from "next/headers";
import { verifytoken } from "./jwt";

export async function getCurrentUser(){
    const cookieStore =await cookies()

    const token = cookieStore.get('token')?.value

    if(!token) throw new Error("Token not provided!")

        const decode = verifytoken(token)
        if(!decode) throw new Error("unauthorized")

            return decode.userId
}