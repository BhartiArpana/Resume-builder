"use client";

import { useAuth } from '@/features/authLayer/hook/useAuth'
import { use, useEffect } from 'react'

type Props = {}

const AuthInitializer = (props: Props) => {
 const {handleGetMe} = useAuth()

 useEffect(()=>{
    handleGetMe()
 },[])
  return null
}

export default AuthInitializer