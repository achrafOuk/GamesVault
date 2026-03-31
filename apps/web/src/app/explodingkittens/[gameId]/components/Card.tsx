import type { Card as tCard } from '@ft_transcendence/shared';

export function Card({ card, selectCard, selectedCards, disabled }: {
  card: tCard;
  selectCard?: React.Dispatch<React.SetStateAction<tCard[]>>;
  selectedCards?: tCard[];
  disabled?: boolean;
}) {
  const isSelected = selectedCards?.some(c => c.id === card.id);

  const handleClick = () => {
    if (disabled || !selectCard) return;

    selectCard(prev => {
      if (isSelected) {
        // Remove card if already selected
        return prev.filter(c => c.id !== card.id);
      } 
        // Add card if not selected
      return [...prev, card];
    });
  };

  return (
    <>
    <img
      src={card.asset}
      className={`w-[149px] h-[208px] ${disabled ? "opacity-40 pointer-events-none cursor-not-allowed" : "hover:cursor-pointer"} ${
        isSelected ? "border-4 border-green-500" : ""
      }`}
      onClick={handleClick}
    />
    </>
  );
}