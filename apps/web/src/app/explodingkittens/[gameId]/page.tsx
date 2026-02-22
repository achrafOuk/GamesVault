'use client'

import GlobalLayout from "@/components/layouts/global-layout";
import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { io } from "socket.io-client";


export default function ExplotionKittens()
{
    const param = useParams();
    const gameId = param.gameId as string;
    const mounted = useRef<boolean>(false);

    useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_SERVER);

    socket.on("game:init", (data:any) =>{
        console.log(data);
    })

    return () => {
      socket.off("game:init")
    };
  }, []);

  return (
  <GlobalLayout>
          game {gameId}
  </GlobalLayout>
  )
}