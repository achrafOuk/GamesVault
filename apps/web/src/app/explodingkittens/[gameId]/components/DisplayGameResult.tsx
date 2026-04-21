
import { Button } from "@/components/atoms/button";
import GlobalLayout from "@/components/layouts/global-layout";
import { cn } from "@/lib/utils";
import { Crown } from "lucide-react";
import { useRouter } from "next/navigation";

export function DisplayGameResult({ gameResult }: { gameResult: { id: number; name: string; order: number , profilePicture: string }[] }) {
  const route = useRouter();
  return (
		<GlobalLayout>
      <div className="flex flex-col items-center justify-center">
      <div className="flex h-fit w-full flex-col  items-center p-[1%] gap-5 bg-[url('https://img.freepik.com/free-vector/flat-design-wood-texture-illustration_23-2149273580.jpg?semt=ais_hybrid&w=740&q=80')] bg-cover">
      {
        gameResult.map((result: { id: number; name: string; order: number }) => (
          // <div key={result.id} className="flex flex-row items-center gap-2">
          <div key={result.id} className={"flex flex-row items-center gap-2 p-[1%] bg-background w-full"}>
            {
              result.order === 0 ? (
                <Crown />
              ) : <>#{result.order + 1}</>
            }
              <img src="/_next/image?url=%2Fheader%2Fprofile%20default%20header.jpg&w=96&q=75" alt={result.name} width={100} height={100} className="rounded-full"/>
               {result.name} 
              </div>
        ))
      }
      <Button variant="primary" className="w-fit" onClick={() => route.push("/game")}>Play again</Button>
      </div>
      </div>
		</GlobalLayout>
  )
}