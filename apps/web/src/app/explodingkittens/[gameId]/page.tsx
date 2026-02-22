'use client'

import GlobalLayout from "@/components/layouts/global-layout";
import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

export default function ExplotionKittens()
{
    const param = useParams();
    const gameId = param.gameId as string;
    // const mounted = useRef<boolean>(false);
    const socket = useRef<Socket | null>(null);

    useEffect(() => {
    socket.current = io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/explotion-kittens`, { withCredentials: true, });
    if (!socket.current)
    {
        console.log('socket is not connected');
        return ;
    }
    else
    {
        console.log('socket is connected');
    }

    socket.current.on('connect', () => {
      console.log('Connected:', socket.current?.id);
    });

    socket.current.on("game:init", (data:any) =>{
        console.log(data);
    })

    socket.current.on("game:error", (data:string) =>{
        console.log(data);
    })

    return () => {
      socket.current?.off("game:init")
      socket.current?.disconnect();
    };
  }, []);

  return (
  <GlobalLayout>
          game {gameId}
  </GlobalLayout>
  )
}