'use client'

import { Button } from "@/components/atoms/button";
import { Dialog, DialogBody, DialogTrigger } from "@/components/atoms/dialog";
import GlobalLayout from "@/components/layouts/global-layout";
import { cn } from "@/lib/utils";
import { useParams } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";



interface tCard  {
	id?: number;
	name: string;
	asset?: string;
	description?: string;
}

const CARDS_ASSETS: Record<string, Omit<tCard, "id">> = {
  'card-back': { 
    name: 'card-back', 
    asset: 'https://x.boardgamearena.net/data/themereleases/current/games/explodingkittens/250114-0856/img/exploding-kittens-base-back.jpg', 
    description: ''
  },
};

interface Player  {
  id: number;
  name: string;
  isAlive: boolean;
  hand_count?: number;
  // image: string; // image URL
  isTurn: boolean;
  isPlayer: boolean;
  hand:tCard[]
};



interface PlayerClient extends Omit<Player, 'hand' >
{
  hand_count: number;
}

interface OpponentProfilesProps {
  opponents: PlayerClient[];
}

function playerDrawExplotionKittens(hand: tCard[])
{
  return hand.some((card) => card.name === "exploding-kitten");
}


function Card({ card, selectCard, selectedCards }: {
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


function OpponentProfiles({ opponents }: OpponentProfilesProps) {
    const visibleOpponents = opponents; // max displayed = 2
    return (
    <div className="flex gap-4 justify-center">
        {
          opponents.map((opponent:PlayerClient)=>(
            <div className="text-center flex flex-col text-2xl" key={opponent.id}>
              <div className="bg-primary text-white rounded-full px-4 py-2">{opponent.name}</div>
              {/* <img src={opponent.image} alt="img" className="w-24 h-24 rounded-full"/> */}
              <div className="">{opponent.hand_count}</div>
            </div>
          )
        )}
    </div>
    );
}

function SeeTheFutureCards({ cards, isOpen, setIsOpen}: { cards: tCard[] , isOpen: boolean, setIsOpen: React.Dispatch<React.SetStateAction<boolean>> }) {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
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

function DrawExplodingKittenModal({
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
  onDefuse: (placement: 'top' | 'bottom' | number) => void;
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
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogBody>
        <div className="flex flex-col gap-4 items-center">
          <p className="text-center font-semibold text-lg">You drew an Exploding Kitten!</p>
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

function DisplayGameResult({ gameResult }: { gameResult: { id: number; name: string; order: number }[] }) {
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

function ThreeOfAKindModal({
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

function DeckAndDiscardCards({ deck, discard }: { deck: number, discard: tCard[] }) {
  return (
    <div className="flex justify-center gap-5">
        <div className=" w-[149px] h-[208px] flex flex-col items-center justify-center">
          <Card card={CARDS_ASSETS["card-back"]} selectedCards={[]} />
          <div>{deck} left</div>
        </div>

        <div className={cn(" w-[149px] h-[208px] flex flex-col items-center justify-center", discard.length === 0 ? "bg-gray-700" : "")}>
          <div className="flex flex-col items-center">
            {

              discard.length > 0 ? (

                  <Card key={discard[discard.length - 1].id} card={discard[discard.length - 1]}  />
              ) : (
                <div> discard</div>
              )
            }
            <div>{discard.length} discarded</div>
          </div>
        </div>
  </div>
  )
}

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

function ActionButtons({ isPlayerTurn, action, handlePlayCard, handleEndTurn }: 
  { isPlayerTurn: boolean, action: "attack" | "favor" | "give_card" | "two_of_a_kind" | null, handlePlayCard: () => void, handleEndTurn: () => void })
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

export default function ExplotionKittens()
{
    const param = useParams();
    const gameId = param.gameId as string;
    // const mounted = useRef<boolean>(false);
    const socket = useRef<Socket | null>(null);
     const [opponents, setOpponents] = useState<PlayerClient[]>([]);
    const [gameState, setGameState] = useState<'loading' | 'start'| 'turn' | 'waiting' | 'ended' >('loading');
    const [deck, setDeck] = useState<number>(0);
    const [isPlayerTurn, setIsPlayerTurn] = useState<boolean>(false);
    const [player, setPlayer] = useState<Player | null>(null);
    const [selectedCard, SelectCard] = useState<tCard[]>([]);
    const [discard, setDiscard] = useState<tCard[]>([]);
    const [isSeeTheFutureOpen, setIsSeeTheFutureOpen] = useState<boolean>(false);
    const [seeTheFutureCards, setSeeTheFutureCards] = useState<tCard[]>([]);
    const [canSelectPlayer, setCanSelectPlayer] = useState<boolean>(false);
    const [action, setAction] = useState<"give_card" | "favor" | "two_of_a_kind" | null>(null);
    const [favorError, setFavorError] = useState<string | null>(null);
    const [showThreeOfAKindModal, setShowThreeOfAKindModal] = useState<boolean>(false);
    const [threeOfAKindTarget, setThreeOfAKindTarget] = useState<number | null>(null);
    const [threeOfAKindCardName, setThreeOfAKindCardName] = useState<string>("");
    const [gameResult, setGameResult] = useState<{ id: number; name: string; order: number }[]>([]);
    const [gameReady, setGameReady] = useState<boolean>(false);
    const [showDrawExplodingKittenModal, setShowDrawExplodingKittenModal] = useState<boolean>(false);
    const [drawExplodingKittenCard, setDrawExplodingKittenCard] = useState<tCard | null>(null);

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

        socket.current.on('game:game_ready', () => {
          setGameReady(true);
        });

        socket.current.on('game:draw_exploding_kitten', (data: { card: tCard }) => {
          setDrawExplodingKittenCard(data.card);
          setShowDrawExplodingKittenModal(true);
        });

        socket.current.on("game:init", (data:any) =>{
            console.log('init:',data);
            setOpponents(data.opponents);
            setGameState(data.status);
            setDeck(data.deck);
            setIsPlayerTurn(data.player.isTurn);
            setPlayer(data.player);
            setDiscard(() => data.discard);
            if (data.status === 'ongoing') setGameReady(true);
        });

        // game:countdown_update
        socket.current.on("game:countdown_update", (data:any) =>{
          console.log(data);
        });

        socket.current.on("game:error", (data: { error?: string }) =>{
            const message = typeof data === "object" && data?.error ? data.error : String(data);
            console.error("Game error:", message);
        })

        socket.current.on("game:favor_card_error", (data: { message?: string }) =>{
            const message = typeof data === "object" && data?.message ? data.message : "Please select a valid card from your hand";
            setFavorError(message);
        })

        socket.current.on("game:see_future", (data:tCard[]) =>{
          setIsSeeTheFutureOpen(true);
          setSeeTheFutureCards(data);
        })

        socket.current.on("game:update", (data:any) =>{
            console.log('update:',data);
            setOpponents(data.opponents);
            setGameState(data.status);
            setDeck(data.deck);
            setIsPlayerTurn(data.player.isTurn);
            setPlayer(data.player);
            setDiscard(data.discard);
            if (data.status === 'ongoing') setGameReady(true);
        })

        socket.current.on("game:select_player", (data:any) =>{
          setCanSelectPlayer(true);
          setAction(data.action);
        })

        socket.current.on("game:wait_for_favor_card", (data:any) =>{
          setAction("favor");
        })

        socket.current.on("game:select_give_card", (data:any) =>{
          setAction("give_card");
          setFavorError(null);
          SelectCard([]);
        })

        socket.current.on("game:resolved_favor_card", (data:any) =>{
          console.log("resolved favor card");
          setAction(null);
          setFavorError(null);
          SelectCard([]);
        });

        socket.current.on("game:game_result", (data:any) =>{
          console.log('game result:', data);
          setGameState("ended");
          setGameResult(data);
        });

        return () => {
          socket.current?.off("game:update");
          socket.current?.off("game:init");
          socket.current?.off("game:game_ready");
          socket.current?.off("game:draw_exploding_kitten");
          socket.current?.off("game:favor_card_error");
          socket.current?.disconnect();
        };
    }, []);

    useEffect(() => {
      if (action === "give_card" && selectedCard.length > 0) {
        setFavorError(null);
      }
    }, [action, selectedCard]);



  const handleEndTurn = () => {
    if (!socket.current) return;
    console.log("end turn");
    socket.current.emit("game:play", { action: "end_turn" });
    SelectCard([]);
  }

  const handlePlayCard = () => {
    if (!socket.current) return;
    const isThreeOfAKind = selectedCard.length === 3 && selectedCard.every((c) => c.name === selectedCard[0].name);
    if (isThreeOfAKind) {
      setShowThreeOfAKindModal(true);
      setThreeOfAKindTarget(null);
      setThreeOfAKindCardName("");
      return;
    }
    socket.current.emit("game:play", { action: "play_card", selected_card: selectedCard.map((card) => card.id) });
    SelectCard([]);
  };

  const handleThreeOfAKindSubmit = () => {
    if (!socket.current || threeOfAKindTarget == null || !threeOfAKindCardName) return;
    socket.current.emit("game:play", {
      action: "play_card",
      selected_card: selectedCard.map((card) => card.id),
      selected_player_id: threeOfAKindTarget,
      selected_card_name: threeOfAKindCardName,
    });
    SelectCard([]);
    setShowThreeOfAKindModal(false);
    setThreeOfAKindTarget(null);
    setThreeOfAKindCardName("");
  };

  const handleSelectCardToGive = () => {
    if (!socket.current) return;
    const cardId = selectedCard[0]?.id;
    if (cardId == null) return;
    socket.current.emit("game:play", { action: "select_card_to_give", card_id: cardId });
    setAction(null);
  }

  const handleSelectPlayer = (playerId: number) => 
  {
    if (!socket.current) return;
    socket.current.emit("game:select_player", playerId);
    setCanSelectPlayer(false);
    setAction(null);
  }

  const handleDefusePlacement = (placement: 'top' | 'bottom' | number) => {
    if (!socket.current) return;
    socket.current.emit("game:play", { action: "defuse", placement });
    setShowDrawExplodingKittenModal(false);
    setDrawExplodingKittenCard(null);
  };

  const handleExplode = () => {
    if (!socket.current) return;
    socket.current.emit("game:play", { action: "ek_explode" });
    setShowDrawExplodingKittenModal(false);
    setDrawExplodingKittenCard(null);
  };
  if (gameState === "ended") {
    return (
      <DisplayGameResult gameResult={gameResult as any} />
    )
  }

  return (
     <GlobalLayout>
      <div className="flex h-fit w-full flex-col justify-center gap-15 bg-red-300 p-10">
        {!gameReady && (
          <div className="flex flex-col items-center justify-center min-h-[50vh]">
            <p className="text-2xl font-semibold">Waiting for other players to join.</p>
          </div>
        )}

        {gameReady && (
          <>
        <DrawExplodingKittenModal
          card={drawExplodingKittenCard}
          isOpen={showDrawExplodingKittenModal}
          onClose={() => {
            setShowDrawExplodingKittenModal(false);
            setDrawExplodingKittenCard(null);
          }}
          hasDefuse={(player?.hand ?? []).some((c) => c.name === 'defuse')}
          onDefuse={handleDefusePlacement}
          onExplode={handleExplode}
          deckSize={deck}
        />
        <SeeTheFutureCards
          cards={seeTheFutureCards}
          isOpen={isSeeTheFutureOpen}
          setIsOpen={setIsSeeTheFutureOpen}
        />
        <ThreeOfAKindModal
          isOpen={showThreeOfAKindModal}
          onClose={() => {
            setShowThreeOfAKindModal(false);
            setThreeOfAKindTarget(null);
            setThreeOfAKindCardName("");
          }}
          opponents={opponents}
          selectedTarget={threeOfAKindTarget}
          onSelectTarget={setThreeOfAKindTarget}
          selectedCardName={threeOfAKindCardName}
          onSelectCardName={setThreeOfAKindCardName}
          onSubmit={handleThreeOfAKindSubmit}
          canSubmit={threeOfAKindTarget != null && threeOfAKindCardName !== ""}
        />

        {
          canSelectPlayer && (
            <div className="flex justify-center bg-red-600">
              <div>
                <div>Select a player to active {action} card</div>
                <div>
                  {opponents.filter((opponent) => opponent.isAlive).map((opponent) => (
                      <Fragment key={opponent.id}>
                      {/* <div key={opponent.id}>{opponent.name}</div> */}
                      <Button variant="primary" onClick={() => handleSelectPlayer(opponent.id)}>
                        Select  {opponent.name}
                        </Button>
                    </Fragment>
                  ))}
                </div>
              </div>
            </div>
          )
        }

        {/* OPPONENTS */}
        <OpponentProfiles opponents={opponents} />
        <DeckAndDiscardCards deck={deck} discard={discard} />

        {/* PLAYER HAND */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="text-2xl font-bold">{player?.name}'s hand</div>

        <ActionButtons isPlayerTurn={isPlayerTurn} action={action} handlePlayCard={handlePlayCard} handleEndTurn={handleEndTurn} />

        
        { action === "give_card" && (
          <div className="flex flex-col items-center gap-2">
            {favorError && (
              <p className="text-red-600 font-medium">{favorError}</p>
            )}
            <div className="flex justify-center gap-2">
              <Button 
                variant="primary" 
                onClick={handleSelectCardToGive}
                disabled={selectedCard.length === 0}
              >
                Select card to give
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-4">
            {player?.hand.map((card) => (
              <Card
                key={card.id}
                card={card}
                selectCard={SelectCard}
                selectedCards={selectedCard}
              />
            ))}
          </div>
        </div>
          </>
        )}
      </div>
    </GlobalLayout>
  )
}