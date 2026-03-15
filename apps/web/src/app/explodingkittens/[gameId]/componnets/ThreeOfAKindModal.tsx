import { Dialog, DialogBody } from "@/components/atoms/dialog";
import { type Card as tCard, CARDS_ASSETS , type MakeMove , type Player, type PlayerClient } from '@ft_transcendence/shared';
import { Button } from "@/components/atoms/button";

const STEALABLE_CARD_NAMES: { value: string; label: string }[] = [
  { value: 'defuse', label: 'Defuse' },
  { value: 'skip', label: 'Skip' },
  { value: 'attack', label: 'Attack' },
  { value: 'shuffle', label: 'Shuffle' },
  { value: 'see-future', label: 'See the Future' },
  { value: 'favor', label: 'Favor' },
  { value: 'nope', label: 'Nope' },
  { value: 'cat-tacocat', label: 'Tacocat' },
  { value: 'cat-hairy', label: 'Hairy Potato Cat' },
  { value: 'cat-cattermelon', label: 'Cattermelon' },
  { value: 'cat-rainbow', label: 'Rainbow Ralphing Cat' },
  { value: 'cat-beard', label: 'Beard Cat' },
];

export function ThreeOfAKindModal({
  isOpen,
  onClose,
  opponents,
  selectedTarget,
  onSelectTarget,
  selectedCardName,
  onSelectCardName,
  onSubmit,
  canSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  opponents: PlayerClient[];
  selectedTarget: number | null;
  onSelectTarget: (id: number | null) => void;
  selectedCardName: string;
  onSelectCardName: (name: string) => void;
  onSubmit: () => void;
  canSubmit: boolean;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogBody>
        <div className="flex flex-col gap-4">
          <div className="text-center font-semibold">3 of a Kind - Select target and card to request</div>
          <div>
            <div className="mb-2">Select target player:</div>
            <div className="flex gap-2 flex-wrap">
              {opponents.filter((o) => o.isAlive).map((opponent) => (
                <Button
                  key={opponent.id}
                  variant={selectedTarget === opponent.id ? "primary" : "secondary"}
                  onClick={() => onSelectTarget(selectedTarget === opponent.id ? null : opponent.id)}
                >
                  {opponent.name}
                </Button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2">Name a card to request:</div>
            <select
              className="w-full border rounded px-3 py-2"
              value={selectedCardName}
              onChange={(e) => onSelectCardName(e.target.value)}
            >
              <option value="">-- Select card --</option>
              {STEALABLE_CARD_NAMES.map(({ value, label }) => (
                <option key={value} value={value} className="bg-background text-white">
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 justify-center">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={onSubmit} disabled={!canSubmit}>
              Play 3 of a Kind
            </Button>
          </div>
        </div>
      </DialogBody>
    </Dialog>
  );
}