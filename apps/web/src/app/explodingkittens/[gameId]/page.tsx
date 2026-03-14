'use client'

import { Button } from "@/components/atoms/button";
import GlobalLayout from "@/components/layouts/global-layout";
import { useParams } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { io, Socket } from "socket.io-client";
import { DisplayGameResult } from "./componnets/DisplayGameResult";
import { DrawExplodingKittenModal } from "./componnets/DrawExplodingKittenModal";
import { SeeTheFutureCards } from "./componnets/SeeTheFutureCards";
import { ThreeOfAKindModal } from "./componnets/ThreeOfAKindModal";
import { OpponentProfiles } from "./componnets/OpponentProfiles";
import { DeckAndDiscardCards } from "./componnets/DeckAndDiscardCards";
import { ActionButtons } from "./componnets/ActionButtons";
import { Card } from "./componnets/Card";
import WaitinScreen from "./componnets/WaitingScreen";



export interface tCard  {
	id?: number;
	name: string;
	asset?: string;
	description?: string;
}

export const CARDS_ASSETS: Record<string, Omit<tCard, "id">> = {
  'card-back': { 
    name: 'card-back', 
    asset: 'https://x.boardgamearena.net/data/themereleases/current/games/explodingkittens/250114-0856/img/exploding-kittens-base-back.jpg', 
    description: ''
  },
};

export interface Player  {
  id: number;
  name: string;
  isAlive: boolean;
  hand_count?: number;
  // image: string; // image URL
  isTurn: boolean;
  isPlayer: boolean;
  hand:tCard[]
};

export interface PlayerClient extends Omit<Player, 'hand' >
{
  hand_count: number;
}

export interface OpponentProfilesProps {
  opponents: PlayerClient[];
}


function GameTable({
  opponents,
  deck,
  discard,
  player,
  isPlayerTurn,
  action,
  favorError,
  selectedCard,
  SelectCard,
  handlePlayCard,
  handleEndTurn,
  handleSelectCardToGive
}: {
  opponents: PlayerClient[]
  deck: number
  discard: tCard[]
  player: Player | null
  isPlayerTurn: boolean
  action: "give_card" | "favor" | "two_of_a_kind" | null
  favorError: string | null
  selectedCard: tCard[]
  SelectCard: Dispatch<SetStateAction<tCard[]>>
  handlePlayCard: () => void
  handleEndTurn: () => void
  handleSelectCardToGive: () => void
}) {
  return (
    <>
      {/* OPPONENTS */}
      <OpponentProfiles opponents={opponents} />
      <DeckAndDiscardCards deck={deck} discard={discard} />

      {/* PLAYER HAND */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="text-2xl font-bold">{player?.name}'s hand</div>
      </div>

      <ActionButtons
        isPlayerTurn={isPlayerTurn}
        action={action}
        handlePlayCard={handlePlayCard}
        handleEndTurn={handleEndTurn}
      />

      {action === "give_card" && (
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
    </>
  )
}

function CountDownTimer({player,ms}: { player:string, ms: number }) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  console.log('timeLimit:', ms, totalSeconds, minutes, seconds);
   
  return (
    <div>
      {player} / {minutes}:{seconds}
    </div>
  )
}

function CountdownTimer({playersTimeLimit}: { playersTimeLimit?: {id: number; name: string; time_limit: number; isAlive: boolean}[] }) {
  console.log('playersTimeLimit:', playersTimeLimit);
  if (playersTimeLimit == null) return null;
  return (
        <div className="flex flex-col items-center justify-center">
          {
              playersTimeLimit?.length > 0 && playersTimeLimit?.map((p) =>{
                return (
                  <CountDownTimer key={p.id} player={p.name} ms={p.time_limit} />
                )
              })
          }
        </div>
  )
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
    const [playersTimeLimit, setPlayersTimeLimit] = useState<{ id: number; name: string; time_limit: number; isAlive: boolean }[]>([]);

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

        socket.current.on("game:countdown_update", (data:any) =>{
          console.log('countdown update:', data);
          setPlayersTimeLimit(data);
        });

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
            // console.log('init:',data);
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
          // console.log(data);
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
        {!gameReady && ( < WaitinScreen />)}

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

          {/* id : 18
          isAlive : true
          name : "a"
          time_limit : 179880 */}

          <div className="flex flex-col items-center justify-center min-h-[50vh] bg-blue-300">
            <CountdownTimer playersTimeLimit={playersTimeLimit} />

              {/* <div className="flex flex-col items-center justify-center">
                {
                    playersTimeLimit?.length > 0 && playersTimeLimit?.map((p) =>{
                      return (
                        <div key={p.id}>{p.name} : {p.time_limit}</div>
                      )
                    })
                }

              </div> */}
            <GameTable
              opponents={opponents}
              deck={deck}
              discard={discard}
              player={player}
              isPlayerTurn={isPlayerTurn}
              action={action}
              favorError={favorError}
              selectedCard={selectedCard}
              SelectCard={SelectCard}
              handlePlayCard={handlePlayCard}
              handleEndTurn={handleEndTurn}
              handleSelectCardToGive={handleSelectCardToGive}
            />
            
          </div>
        </>
      )}
    </div>
    </GlobalLayout>

  )
}