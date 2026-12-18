
"use client";
import LoadingUI from "@/components/loading/LoadingUi";
import { RootState } from "@/lib/store/app.store";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";
import { useSelector } from "react-redux";

type Props = {};

const layout = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter()
    const {user,loading} = useSelector((state:RootState)=>state.auth)

     useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return <LoadingUI show />;
  }

  return <>{children}</>;
};

export default layout;
