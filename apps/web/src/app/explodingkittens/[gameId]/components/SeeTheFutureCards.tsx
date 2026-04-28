import { Dialog, DialogBody } from "@/components/atoms/dialog";
import { type Card as tCard, CARDS_ASSETS , type MakeMove , type Player, type PlayerClient } from '@ft_transcendence/shared';
import { Button } from "@/components/atoms/button";
import { Card } from "./Card";

export function SeeTheFutureCards({ cards, isOpen, setIsOpen}: { cards: tCard[] , isOpen: boolean, setIsOpen: React.Dispatch<React.SetStateAction<boolean>> }) {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen} canDismiss={false}>
      <DialogBody>
        <div className="text-center">See the next top 3 cards from the deck</div>
        <div className="flex gap-4">
          {cards.map((card, index) => (
            <div className="flex flex-col items-center justify-center" key={card.id}>
              <Card key={card.id} card={card} selectedCards={[]} />
              <div className="text-xl">{index + 1}</div>
            </div>
          ))}
        </div>
        <Button className="justify-center" variant="primary" onClick={() => setIsOpen(false)}>
          close
        </Button>
      </DialogBody>
    </Dialog>
  )
}