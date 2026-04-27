import { useEffect, useState } from "react";
import type { Card as tCard } from '@ft_transcendence/shared';
import { Dialog, DialogBody } from "@/components/atoms/dialog";
import { Card } from "./Card";
import { Button } from "@/components/atoms/button";

export function DrawExplodingKittenModal({
  card,
  isOpen,
  onClose,
  hasDefuse,
  onDefuse,
  onExplode,
  deckSize,
}: {
  card: tCard | null;
  isOpen: boolean;
  onClose: () => void;
  hasDefuse: boolean;
  onDefuse: (placement: number) => void;
  onExplode: () => void;
  deckSize: number;
}) {
  const [delayPassed, setDelayPassed] = useState(false);
  const [placementIndex, setPlacementIndex] = useState<number>(0);

  useEffect(() => {
    if (!isOpen || !card) return;
    setDelayPassed(false);
    setPlacementIndex(0);
    const timer = setTimeout(() => setDelayPassed(true), 2000);
    return () => clearTimeout(timer);
  }, [isOpen, card]);

  if (card == null) return null;

  const maxIndex = Math.max(0, deckSize);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()} canDismiss={false}>
      <DialogBody>
        <div className="flex flex-col gap-4 items-center">
          <p className="text-center font-semibold text-lg">You draw an Exploding Kitten!</p>
          <div className="flex flex-col items-center justify-center">
            <Card card={card} selectedCards={[]} />
          </div>
          {!delayPassed && (
            <p className="text-center text-muted-foreground">Resolving in 2 seconds...</p>
          )}
          {delayPassed && hasDefuse && (
            <div className="flex flex-col gap-3 w-full">
              <p className="text-center">Use a Defuse to put it back in the deck. Choose position by index (0 = top, {maxIndex} = bottom):</p>
              <div className="flex gap-2 items-center justify-center">
                <label htmlFor="placement-index" className="text-sm font-medium">
                  Index:
                </label>
                <input
                  id="placement-index"
                  type="number"
                  min={0}
                  max={maxIndex}
                  value={placementIndex}
                  onChange={(e) => setPlacementIndex(Math.min(maxIndex, Math.max(0, e.target.valueAsNumber || 0)))}
                  className="w-20 border rounded px-2 py-1.5 bg-background text-foreground"
                />
              </div>
              <Button
                variant="primary"
                className="w-full"
                onClick={() => {
                  onDefuse(placementIndex);
                  onClose();
                }}
              >
                Defuse and place in deck
              </Button>
            </div>
          )}
          {delayPassed && !hasDefuse && (
            <div className="flex flex-col gap-3">
              <p className="text-center text-destructive font-medium">You exploded! You are eliminated.</p>
              <Button
                variant="primary"
                onClick={() => {
                  onExplode();
                  onClose();
                }}
              >
                Continue
              </Button>
            </div>
          )}
        </div>
      </DialogBody>
    </Dialog>
  );
}