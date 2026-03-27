import { Button } from "@/components/atoms/button";

export function ActionButtons({ isPlayerTurn, action, handlePlayCard, handleEndTurn }: 
  { isPlayerTurn: boolean, action: "attack" | "favor" | "give_card" | "two_of_a_kind" | "three_of_a_kind" | null | "select_nope_card_or_not" | "nope_waiting_others", handlePlayCard: () => void, handleEndTurn: () => void })
{
  if (action === "nope_waiting_others")
  {
    return (<div className="text-center text-sm font-medium">Waiting for Nope responses…</div>);
  }
  if (action === "select_nope_card_or_not")
  {
    return null;
  }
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