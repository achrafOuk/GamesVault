'use client'

import { Button } from "@/components/atoms/button";
import GlobalLayout from "@/components/layouts/global-layout";
import { useParams } from "next/navigation";
import { Fragment, useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { io, Socket } from "socket.io-client";
import { DisplayGameResult } from "./componnets/DisplayGameResult";
import { DrawExplodingKittenModal } from "./componnets/DrawExplodingKittenModal";
import { SeeTheFutureCards } from "./componnets/SeeTheFutureCards";
import { Dialog, DialogBody } from "@/components/atoms/dialog";
import { OpponentProfiles } from "./componnets/OpponentProfiles";
import { DeckAndDiscardCards } from "./componnets/DeckAndDiscardCards";
import { ActionButtons } from "./componnets/ActionButtons";
import { Card } from "./componnets/Card";
import WaitinScreen from "./componnets/WaitingScreen";

import { type Card as tCard, CARDS_ASSETS , type MakeMove , type Player, type PlayerClient } from '@ft_transcendence/shared';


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
  handleSelectCardToGive,
  handInteractionDisabled,
}: {
  opponents: PlayerClient[]
  deck: number
  discard: tCard[]
  player: Player | null
  isPlayerTurn: boolean
  action: "give_card" | "favor" | "two_of_a_kind" | "three_of_a_kind" | null | "select_nope_card_or_not" | "nope_waiting_others"
  favorError: string | null
  selectedCard: tCard[]
  SelectCard: Dispatch<SetStateAction<tCard[]>>
  handlePlayCard: () => void
  handleEndTurn: () => void
  handleSelectCardToGive: () => void
  handInteractionDisabled: boolean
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
            disabled={handInteractionDisabled}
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
  ////console.log('timeLimit:', ms, totalSeconds, minutes, seconds);
   
  return (
    <div>
      {player} / {minutes}:{seconds}
    </div>
  )
}

function CountdownTimer({playersTimeLimit}: { playersTimeLimit?: {id: number; name: string; time_limit: number; isAlive: boolean}[] }) {
  ////console.log('playersTimeLimit:', playersTimeLimit);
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

function GameErrorNotifications({
  messages,
  onDismiss,
}: {
  messages: { id: number; text: string }[];
  onDismiss: (id: number) => void;
}) {
  if (messages.length === 0) return null;
  return (
    <div className="fixed top-4 right-4 z-[100] flex max-w-sm flex-col gap-2">
      {messages.map((m) => (
        <div
          key={m.id}
          className="flex items-start justify-between gap-2 rounded border border-red-500/40 bg-black/85 px-3 py-2 text-sm text-white shadow-lg"
        >
          <span className="leading-snug">{m.text}</span>
          <button
            type="button"
            className="shrink-0 text-white/70 hover:text-white"
            onClick={() => onDismiss(m.id)}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}


const CARD_NAME_LABELS: Record<string, string> = {
  'defuse': 'Defuse',
  'skip': 'Skip',
  'attack': 'Attack',
  'shuffle': 'Shuffle',
  'see-future': 'See the Future',
  'favor': 'Favor',
  'nope': 'Nope',
  'cat-tacocat': 'Tacocat',
  'cat-hairy': 'Hairy Potato Cat',
  'cat-cattermelon': 'Cattermelon',
  'cat-rainbow': 'Rainbow Ralphing Cat',
  'cat-beard': 'Beard Cat',
  'exploding-kitten': 'Exploding Kitten',
};

function NameCardModal({
  isOpen,
  onClose,
  cards,
  selectedCardName,
  onSelectCardName,
  onSubmit,
  canSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  cards: string[];
  selectedCardName: string;
  onSelectCardName: (name: string) => void;
  onSubmit: () => void;
  canSubmit: boolean;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogBody>
        <div className="flex flex-col gap-4">
          <div className="text-center font-semibold">3 of a Kind - Name a card to steal</div>
          <div>
            <div className="mb-2">Select the card you want to request:</div>
            <select
              className="w-full border rounded px-3 py-2"
              value={selectedCardName}
              onChange={(e) => onSelectCardName(e.target.value)}
            >
              <option value="">-- Select card --</option>
              {cards.map((cardName) => (
                <option key={cardName} value={cardName} className="bg-background text-white">
                  {CARD_NAME_LABELS[cardName] ?? cardName}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 justify-center">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={onSubmit} disabled={!canSubmit}>
              Request Card
            </Button>
          </div>
        </div>
      </DialogBody>
    </Dialog>
  );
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
    const [action, setAction] = useState<"give_card" | "favor" | "two_of_a_kind" | "three_of_a_kind" | null | "select_nope_card_or_not" | "nope_waiting_others">(null);
    const [favorError, setFavorError] = useState<string | null>(null);
    const [showNameCardModal, setShowNameCardModal] = useState<boolean>(false);
    const [nameCardOptions, setNameCardOptions] = useState<string[]>([]);
    const [nameCardSelectedName, setNameCardSelectedName] = useState<string>("");
    const [gameResult, setGameResult] = useState<{ id: number; name: string; order: number }[]>([]);
    const [gameReady, setGameReady] = useState<boolean>(false);
    const [showDrawExplodingKittenModal, setShowDrawExplodingKittenModal] = useState<boolean>(false);
    const [drawExplodingKittenCard, setDrawExplodingKittenCard] = useState<tCard | null>(null);
    const [playersTimeLimit, setPlayersTimeLimit] = useState<{ id: number; name: string; time_limit: number; isAlive: boolean }[]>([]);
    const [errorMessages, setErrorMessages] = useState<{ id: number; text: string }[]>([]);
    const errorIdRef = useRef(0);

    const pushGameError = useCallback((text: string) => {
      const id = ++errorIdRef.current;
      setErrorMessages((prev) => [...prev, { id, text }]);
      setTimeout(() => {
        setErrorMessages((prev) => prev.filter((e) => e.id !== id));
      }, 6000);
    }, []);

    useEffect(() => {
        socket.current = io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/explotion-kittens`, { withCredentials: true, });
        if (!socket.current)
        {
            ////console.log('socket is not connected');
            return ;
        }
        else
        {
            ////console.log('socket is connected');
        }

        socket.current.on("game:countdown_update", (data:any) =>{
          ////console.log('countdown update:', data);
          setPlayersTimeLimit(data);
        });

        socket.current.on('connect', () => {
          ////console.log('Connected:', socket.current?.id);
        });

        socket.current.on('game:game_ready', () => {
          setGameReady(true);
        });

        socket.current.on('game:draw_exploding_kitten', (data: { card: tCard }) => {
          setDrawExplodingKittenCard(data.card);
          setShowDrawExplodingKittenModal(true);
        });

        socket.current.on("game:init", (data:any) =>{
            ////console.log('init:',data);
            setOpponents(data.opponents);
            setGameState(data.status);
            setDeck(data.deck);
            setIsPlayerTurn(data.player.isTurn);
            setPlayer(data.player);
            setDiscard(() => data.discard);
            if (data.status === 'ongoing') setGameReady(true);
            if (data.player?.status === 'waiting_for_favor_card') setAction('favor');
            else if (data.player?.status === 'select_card_to_give') setAction('give_card');
            else if (data.player?.status === 'waiting_for_play_or_not_nope_button') setAction('select_nope_card_or_not');
            else if (data.player?.status === 'waiting_for_player_response') setAction('nope_waiting_others');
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
            ////console.log('update:',data);
            setOpponents(data.opponents);
            setGameState(data.status);
            setDeck(data.deck);
            setIsPlayerTurn(data.player.isTurn);
            setPlayer(data.player);
            setDiscard(data.discard);
            if (data.status === 'ongoing') setGameReady(true);
            if (data.player?.status === 'waiting_for_favor_card') setAction('favor');
            else if (data.player?.status === 'select_card_to_give') setAction('give_card');
            else if (data.player?.status === 'waiting_for_play_or_not_nope_button') setAction('select_nope_card_or_not');
            else if (data.player?.status === 'waiting_for_player_response') setAction('nope_waiting_others');
            else if (data.player?.status === 'thinking' || data.player?.status === 'waiting') {
              setAction((a) =>
                a === 'select_nope_card_or_not' || a === 'nope_waiting_others' ? null : a,
              );
            }
        })

        socket.current.on("game:select_player", (data:any) =>{
          setCanSelectPlayer(true);
          setAction(data.action);
        })

        socket.current.on("game:wait_for_favor_card", (data:any) =>{
          ////console.log("wait for favor card");
          setAction("favor");
        })

        socket.current.on("game:select_give_card", (data:any) =>{
          setAction("give_card");
          setFavorError(null);
          SelectCard([]);
        })

        socket.current.on("game:resolved_favor_card", (data:any) =>{
          ////console.log("resolved favor card");
          setAction(null);
          setFavorError(null);
          SelectCard([]);
        });

        socket.current.on("game:name_card", (data: { cards: string[] }) =>{
          setNameCardOptions(data.cards);
          setNameCardSelectedName("");
          setShowNameCardModal(true);
        });

        socket.current.on("game:game_result", (data:any) =>{
          ////console.log('game result:', data);
          setGameState("ended");
          setGameResult(data);
        });

        socket.current.on("game:waiting_for_play_or_not_nope_button", () =>{
          setAction("select_nope_card_or_not");
        });

        socket.current.on("game:player_disconnected", (data: { playerId: number }) => {
          pushGameError(`Player disconnected (${data.playerId}).`);
        });

        socket.current.on("game:player_died", (data: { playerId: number; reason?: string }) => {
          pushGameError(`Player eliminated (${data.playerId}${data.reason ? `: ${data.reason}` : ""}).`);
        });

        socket.current.on("game:exploding_kitten_drawn", (data: { playerId: number }) => {
          pushGameError(`Exploding Kitten drawn by player ${data.playerId}.`);
        });

        return () => {
          socket.current?.removeAllListeners();
          socket.current?.disconnect();
        };
    }, [pushGameError]);

    useEffect(() => {
      if (action === "give_card" && selectedCard.length > 0) {
        setFavorError(null);
      }
    }, [action, selectedCard]);



  const spectatorOnly =
    !!player &&
    (!player.isAlive || player.status === "dead" || player.status === "offline");
  const handInteractionDisabled =
    spectatorOnly ||
    action === "nope_waiting_others" ||
    action === "select_nope_card_or_not";

  const handleEndTurn = () => {
    if (!socket.current) return;
    if (spectatorOnly || action === "nope_waiting_others" || action === "select_nope_card_or_not") return;
    socket.current.emit("game:play", { action: "end_turn" });
    SelectCard([]);
  }

  const handlePlayCard = () => {
    if (!socket.current) return;
    if (spectatorOnly || action === "nope_waiting_others" || action === "select_nope_card_or_not") return;
    socket.current.emit("game:play", { action: "play_card", selected_card: selectedCard.map((card) => card.id) });
    SelectCard([]);
  };

  const handleNameCardSubmit = () => {
    if (!socket.current || !nameCardSelectedName) return;
    socket.current.emit("game:name_card", { selected_card_name: nameCardSelectedName });
    setShowNameCardModal(false);
    setNameCardSelectedName("");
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
    if (!socket.current || spectatorOnly) return;
    socket.current.emit("game:select_player", playerId);
    setCanSelectPlayer(false);
    // For favor: keep "waiting" UI; server will send game:wait_for_favor_card or game:update
    if (action !== 'favor') setAction(null);
  }

  const handleDefusePlacement = (placement: number) => {
    if (!socket.current) return;
    socket.current.emit("game:play", { action: "defuse", placement });
    setShowDrawExplodingKittenModal(false);
    setDrawExplodingKittenCard(null);
  };

  const handleRefuseToPlayNope = () => {
    if (!socket.current) return;
    socket.current.emit("game:refuse_play_nope", {});
    setAction(null);
  }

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

  const hanldePlayNopeCard = () => {
    if (!socket.current) return;
    const nopeCard = player?.hand.find((card) => card.name === 'nope');
    if (nopeCard == null) return;
    socket.current.emit("game:play_nope", { selected_card: [nopeCard.id] });
    setAction(null);
  }

  return (
     <GlobalLayout>
      <GameErrorNotifications
        messages={errorMessages}
        onDismiss={(id) => setErrorMessages((prev) => prev.filter((e) => e.id !== id))}
      />
      <div className="flex h-fit w-full flex-col justify-center gap-15 bg-red-300 p-10 min-h-[90vh]">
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
        <NameCardModal
          isOpen={showNameCardModal}
          onClose={() => {
            setShowNameCardModal(false);
            setNameCardSelectedName("");
          }}
          cards={nameCardOptions}
          selectedCardName={nameCardSelectedName}
          onSelectCardName={setNameCardSelectedName}
          onSubmit={handleNameCardSubmit}
          canSubmit={nameCardSelectedName !== ""}
        />

        {
          canSelectPlayer && !spectatorOnly && (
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


          <div className="flex flex-col items-center justify-center  ">
            <CountdownTimer playersTimeLimit={playersTimeLimit} />
            {
               action === "select_nope_card_or_not" && (
                <div className="flex flex-row gap-2 items-center justify-center">
                  <Button variant="primary" onClick={hanldePlayNopeCard}>Play Nope Card</Button>
                  <Button variant="primary" onClick={() =>handleRefuseToPlayNope()}>Cancel</Button>
                </div>
               )
            }

            <GameTable
              opponents={opponents}
              deck={deck}
              discard={discard}
              player={player}
              isPlayerTurn={isPlayerTurn && !spectatorOnly}
              action={action}
              favorError={favorError}
              selectedCard={selectedCard}
              SelectCard={SelectCard}
              handlePlayCard={handlePlayCard}
              handleEndTurn={handleEndTurn}
              handleSelectCardToGive={handleSelectCardToGive}
              handInteractionDisabled={handInteractionDisabled}
            />
            
          </div>
        </>
      )}
    </div>
    </GlobalLayout>

  )
}