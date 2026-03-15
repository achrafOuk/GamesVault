import { Button } from "@/components/atoms/button";

export function ActionButtons({ isPlayerTurn, action, handlePlayCard, handleEndTurn }: 
  { isPlayerTurn: boolean, action: "attack" | "favor" | "give_card" | "two_of_a_kind" | "three_of_a_kind" | null, handlePlayCard: () => void, handleEndTurn: () => void })
{
  if (!isPlayerTurn)
  {
    return (<div>Please wait your turn</div>);
  }
  if (action == null)
  {
    return (
      <div className="flex gap-6">
        <Button variant="primary" onClick={handlePlayCard}>Play</Button>
        <Button variant="primary" onClick={handleEndTurn}>End turn</Button>
      </div>
    );
  }
  if (action === "favor")
  {
    return (
      <div>wait for the other player to select a card</div>
    )
  }
  if (action === "two_of_a_kind")
  {
    return (
      <div>Select a player above to steal a random card</div>
    )
  }
  return ( <></>);
}