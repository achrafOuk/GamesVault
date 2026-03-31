
export function DisplayGameResult({ gameResult }: { gameResult: { id: number; name: string; order: number }[] }) {
  return (
    <>
      {
        gameResult.map((result: { id: number; name: string; order: number }, index: number) => (
          <div key={result.id}>
            #{result.order + 1}. {result.name} 
          </div>
        ))
      }
    </>
  )
}