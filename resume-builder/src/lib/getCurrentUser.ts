import { cookies } from "next/headers";
import { verifytoken } from "./jwt";

export async function getCurrentUser(){
    const cookieStore = cookies()

    const token = (await cookieStore).get('token')?.value

    if(!token) throw new Error("Token not provided!")

        const decode = verifytoken(token)
        if(!decode) throw new Error("unauthorized")

            return decode.userId
}