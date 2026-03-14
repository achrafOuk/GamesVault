import type { tCard } from "../page";

export function Card({ card, selectCard, selectedCards }: {
  card: tCard;
  selectCard?: React.Dispatch<React.SetStateAction<tCard[]>>;
  selectedCards?: tCard[];
}) {
  const isSelected = selectedCards?.some(c => c.id === card.id);

  const handleClick = () => {
    if (!selectCard) return;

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
      className={`w-[149px] h-[208px] hover:cursor-pointer ${
        isSelected ? "border-4 border-green-500" : ""
      }`}
      onClick={handleClick}
    />
    </>
  );
}