"use client";

import type {
	Player,
	PlayerClient,
	Card as tCard,
} from "@ft_transcendence/shared";
import { useParams } from "next/navigation";
import {
	type Dispatch,
	Fragment,
	type SetStateAction,
	useEffect,
	useRef,
	useState,
} from "react";
import { io, type Socket } from "socket.io-client";
import { Button } from "@/components/atoms/button";
import { Dialog, DialogBody } from "@/components/atoms/dialog";
import GlobalLayout from "@/components/layouts/global-layout";
import { ActionButtons } from "./components/ActionButtons";
import { Card } from "./components/Card";
import { DeckAndDiscardCards } from "./components/DeckAndDiscardCards";
import { DisplayGameResult } from "./components/DisplayGameResult";
import { DrawExplodingKittenModal } from "./components/DrawExplodingKittenModal";
import {
	CountDownTimer,
	OpponentProfiles,
} from "./components/OpponentProfiles";
import { SeeTheFutureCards } from "./components/SeeTheFutureCards";
import { GameNotFound } from "@/features/game/components/organisms/game-not-found";
import WaitinScreen from "./components/WaitingScreen";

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
	opponents: PlayerClient[];
	deck: number;
	discard: tCard[];
	player: Player | null;
	isPlayerTurn: boolean;
	action:
		| "give_card"
		| "favor"
		| "two_of_a_kind"
		| "three_of_a_kind"
		| null
		| "select_nope_card_or_not"
		| "nope_waiting_others";
	favorError: string | null;
	selectedCard: tCard[];
	SelectCard: Dispatch<SetStateAction<tCard[]>>;
	handlePlayCard: () => void;
	handleEndTurn: () => void;
	handleSelectCardToGive: () => void;
	handInteractionDisabled: boolean;
}) {
	return (
		<div className="flex flex-col items-center justify-center gap-5">
			{/* OPPONENTS */}
			<OpponentProfiles opponents={opponents} />
			<DeckAndDiscardCards deck={deck} discard={discard} />

			{/* PLAYER HAND */}
			<div className="flex flex-col items-center justify-center gap-2">
				<div className="flex flex-col items-center gap-1.5">
					<div className="font-bold text-2xl">{player?.name}'s hand</div>
				</div>

				<ActionButtons
					isPlayerTurn={isPlayerTurn}
					action={action}
					handlePlayCard={handlePlayCard}
					handleEndTurn={handleEndTurn}
				/>
				<CountDownTimer ms={player?.time_limit ?? 0} />
			</div>

			{action === "give_card" && (
				<div className="flex flex-col items-center gap-2">
					{favorError && (
						<p className="font-medium text-red-600">{favorError}</p>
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

			<div className="flex flex-wrap justify-center gap-4">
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
		</div>
	);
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
	defuse: "Defuse",
	skip: "Skip",
	attack: "Attack",
	shuffle: "Shuffle",
	"see-future": "See the Future",
	favor: "Favor",
	nope: "Nope",
	"cat-tacocat": "Tacocat",
	"cat-hairy": "Hairy Potato Cat",
	"cat-cattermelon": "Cattermelon",
	"cat-rainbow": "Rainbow Ralphing Cat",
	"cat-beard": "Beard Cat",
	"exploding-kitten": "Exploding Kitten",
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
					<div className="text-center font-semibold">
						3 of a Kind - Name a card to steal
					</div>
					<div>
						<div className="mb-2">Select the card you want to request:</div>
						<select
							className="w-full rounded border px-3 py-2"
							value={selectedCardName}
							onChange={(e) => onSelectCardName(e.target.value)}
						>
							<option value="">-- Select card --</option>
							{cards.map((cardName) => (
								<option
									key={cardName}
									value={cardName}
									className="bg-background text-white"
								>
									{CARD_NAME_LABELS[cardName] ?? cardName}
								</option>
							))}
						</select>
					</div>
					<div className="flex justify-center gap-2">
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
type WaitingForPlayOrNotNopeButton = {
	playedByName: string;
	cardName: string;
	attackedPlayerName?: string;
};

export default function ExplotionKittens() {
	const param = useParams();
	const gameId = param.gameId as string;
	// const mounted = useRef<boolean>(false);
	const socket = useRef<Socket | null>(null);
	const [opponents, setOpponents] = useState<PlayerClient[]>([]);
	const [gameState, setGameState] = useState<
		"loading" | "start" | "turn" | "waiting" | "ended"
	>("loading");
	const [deck, setDeck] = useState<number>(0);
	const [nopeData, setNopeData] =
		useState<WaitingForPlayOrNotNopeButton | null>(null);
	const [isPlayerTurn, setIsPlayerTurn] = useState<boolean>(false);
	const [player, setPlayer] = useState<Player | null>(null);
	const [selectedCard, SelectCard] = useState<tCard[]>([]);
	const [discard, setDiscard] = useState<tCard[]>([]);
	const [isSeeTheFutureOpen, setIsSeeTheFutureOpen] = useState<boolean>(false);
	const [seeTheFutureCards, setSeeTheFutureCards] = useState<tCard[]>([]);
	const [canSelectPlayer, setCanSelectPlayer] = useState<boolean>(false);
	const [action, setAction] = useState<
		| "give_card"
		| "favor"
		| "two_of_a_kind"
		| "three_of_a_kind"
		| null
		| "select_nope_card_or_not"
		| "nope_waiting_others"
	>(null);
	const [favorError, setFavorError] = useState<string | null>(null);
	const [gameError, setGameError] = useState<string | null>(null);
	const [showNameCardModal, setShowNameCardModal] = useState<boolean>(false);
	const [nameCardOptions, setNameCardOptions] = useState<string[]>([]);
	const [nameCardSelectedName, setNameCardSelectedName] = useState<string>("");
	const [gameResult, setGameResult] = useState<
		{ id: number; name: string; order: number; profilePicture: string }[]
	>([]);
	const [gameReady, setGameReady] = useState<boolean>(false);
	const [showDrawExplodingKittenModal, setShowDrawExplodingKittenModal] =
		useState<boolean>(false);
	const [drawExplodingKittenCard, setDrawExplodingKittenCard] =
		useState<tCard | null>(null);
	const [errorMessages, setErrorMessages] = useState<
		{ id: number; text: string }[]
	>([]);
	const [roomNotFound, setRoomNotFound] = useState(false);

	// biome-ignore lint/correctness/useExhaustiveDependencies: the Update of the player data won't happend if we use the exhaustive dependencies
	useEffect(() => {
		socket.current = io(
			`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/explotion-kittens`,
			{ withCredentials: true, transports: ["websocket", "polling"] },
		);
		if (!socket.current) {
			//////console.log('socket is not connected');
			return;
		}
		socket.current.on("connect", () => {
			//////console.log('Connected:', socket.current?.id);
		});

		socket.current.on("game:room-not-found", () => {
			setRoomNotFound(true);
		});

		socket.current.on("game:game_ready", () => {
			setGameReady(true);
		});

		socket.current.on("game:draw_exploding_kitten", (data: { card: tCard }) => {
			setDrawExplodingKittenCard(data.card);
			setShowDrawExplodingKittenModal(true);
		});

		socket.current.on("game:init", (data: any) => {
			//console.log("init:", data);
			//////console.log('init:',data);
			setOpponents(data.opponents);
			setGameState(data.status);
			setDeck(data.deck);
			setIsPlayerTurn(data.player.isTurn);
			setPlayer(data.player);
			setDiscard(() => data.discard);
			if (data.status === "ongoing") setGameReady(true);
			if (data.player?.status === "waiting_for_favor_card") setAction("favor");
			else if (data.player?.status === "select_card_to_give")
				setAction("give_card");
			else if (data.player?.status === "waiting_for_play_or_not_nope_button")
				setAction("select_nope_card_or_not");
			else if (data.player?.status === "waiting_for_player_response")
				setAction("nope_waiting_others");
		});

		socket.current.on("game:error", (data: { error?: string }) => {
			const message =
				typeof data === "object" && data?.error ? data.error : String(data);
			setGameError(message);
			console.log("game error:", message);
		});

		socket.current.on("game:favor_card_error", (data: { message?: string }) => {
			const message =
				typeof data === "object" && data?.message
					? data.message
					: "Please select a valid card from your hand";
			setFavorError(message);
		});

		socket.current.on("game:see_future", (data: tCard[]) => {
			setIsSeeTheFutureOpen(true);
			setSeeTheFutureCards(data);
		});

		socket.current.on("game:update", (data: any) => {
			// setOpponents(data.opponents);
			setGameState(data.status);
			setDeck(data.deck);
			setIsPlayerTurn(data.player.isTurn);
			setPlayer(data.player);
			setDiscard(data.discard);
			if (data.status === "ongoing") setGameReady(true);
			if (data.player?.status === "waiting_for_favor_card") setAction("favor");
			else if (data.player?.status === "select_card_to_give")
				setAction("give_card");
			else if (data.player?.status === "waiting_for_play_or_not_nope_button")
				setAction("select_nope_card_or_not");
			else if (data.player?.status === "waiting_for_player_response")
				setAction("nope_waiting_others");
			else if (
				data.player?.status === "thinking" ||
				data.player?.status === "waiting"
			) {
				setAction((a) =>
					a === "select_nope_card_or_not" || a === "nope_waiting_others"
						? null
						: a,
				);
			}
		});

		socket.current.on("game:select_player", (data: any) => {
			setCanSelectPlayer(true);
			setAction(data.action);
		});

		socket.current.on("game:wait_for_favor_card", (data: any) => {
			//////console.log("wait for favor card");
			setAction("favor");
		});

		socket.current.on("game:select_give_card", (data: any) => {
			setAction("give_card");
			setFavorError(null);
			SelectCard([]);
		});

		socket.current.on("game:resolved_favor_card", (data: any) => {
			//////console.log("resolved favor card");
			setAction(null);
			setFavorError(null);
			SelectCard([]);
		});

		socket.current.on("game:name_card", (data: { cards: string[] }) => {
			setNameCardOptions(data.cards);
			setNameCardSelectedName("");
			setShowNameCardModal(true);
		});

		socket.current.on("game:game_result", (data: any) => {
			//////console.log('game result:', data);
			setGameState("ended");
			setGameResult(data);
		});

		socket.current.on(
			"game:waiting_for_play_or_not_nope_button",
			(data: WaitingForPlayOrNotNopeButton) => {
				setAction("select_nope_card_or_not");
				setNopeData(data);
			},
		);

		socket.current.on(
			"game:player_disconnected",
			(data: { playerId: number }) => {},
		);

		socket.current.on(
			"game:player_died",
			(data: { playerId: number; reason?: string }) => {},
		);

		socket.current.on(
			"game:exploding_kitten_drawn",
			(data: { playerId: number }) => {
				console.log("exploding kitten drawn:", data, player?.hand);
			},
		);

		socket.current.on("game:countdown_update", (data: any) => {
			// setPlayersTimeLimit(data);
			const ops = data.find(
				(d: Pick<PlayerClient, "id">) => d.id !== player?.id,
			);
			const current = data.find(
				(d: Pick<PlayerClient, "id">) => d.id === player?.id,
			);
			if (player != null && current != null) {
				setPlayer((player) => ({
					...player,
					...current,
					time_limit: current.time_limit,
				}));
			}

			if (ops) {
				setOpponents((prev_oppenets) =>
					prev_oppenets.map((opponent) => {
						return { ...opponent, time_limit: ops.time_limit };
					}),
				);
			}

			setOpponents((prev_oppenets) =>
				prev_oppenets.map((opponent) => {
					return {
						...opponent,
						time_limit:
							data.find((d: { id: number }) => d.id === opponent.id)
								?.time_limit ?? 0,
					};
				}),
			);
		});

		return () => {
			socket.current?.removeAllListeners();
			socket.current?.disconnect();
		};
	}, []);

	useEffect(() => {
		if (action === "give_card" && selectedCard.length > 0) {
			setFavorError(null);
		}
	}, [action, selectedCard]);

	const spectatorOnly =
		!!player &&
		(!player.isAlive ||
			player.status === "dead" ||
			player.status === "offline");
	const handInteractionDisabled =
		spectatorOnly ||
		action === "nope_waiting_others" ||
		action === "select_nope_card_or_not";

	const handleEndTurn = () => {
		if (!socket.current) return;
		if (
			spectatorOnly ||
			action === "nope_waiting_others" ||
			action === "select_nope_card_or_not"
		)
			return;
		socket.current.emit("game:play", { action: "end_turn" });
		SelectCard([]);
	};

	const handlePlayCard = () => {
		if (!socket.current) return;
		if (
			spectatorOnly ||
			action === "nope_waiting_others" ||
			action === "select_nope_card_or_not"
		)
			return;
		socket.current.emit("game:play", {
			action: "play_card",
			selected_card: selectedCard.map((card) => card.id),
		});
		SelectCard([]);
	};

	const handleNameCardSubmit = () => {
		if (!socket.current || !nameCardSelectedName) return;
		socket.current.emit("game:name_card", {
			selected_card_name: nameCardSelectedName,
		});
		setShowNameCardModal(false);
		setNameCardSelectedName("");
	};

	const handleSelectCardToGive = () => {
		if (!socket.current) return;
		const cardId = selectedCard[0]?.id;
		if (cardId == null) return;
		socket.current.emit("game:play", {
			action: "select_card_to_give",
			card_id: cardId,
		});
		setAction(null);
	};

	const handleSelectPlayer = (playerId: number) => {
		if (!socket.current || spectatorOnly) return;
		socket.current.emit("game:select_player", playerId);
		setCanSelectPlayer(false);
		// For favor: keep "waiting" UI; server will send game:wait_for_favor_card or game:update
		if (action !== "favor") setAction(null);
	};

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
	};

	const handleExplode = () => {
		if (!socket.current) return;
		socket.current.emit("game:play", { action: "ek_explode" });
		setShowDrawExplodingKittenModal(false);
		setDrawExplodingKittenCard(null);
	};
	if (roomNotFound) {
		return (
			<GlobalLayout>
				<div className="relative flex h-fit min-h-[70vh] w-full flex-col">
					<GameNotFound />
				</div>
			</GlobalLayout>
		);
	}

	if (gameState === "ended") {
		return <DisplayGameResult gameResult={gameResult} />;
	}

	const hanldePlayNopeCard = () => {
		if (!socket.current) return;
		const nopeCard = player?.hand.find((card) => card.name === "nope");
		if (nopeCard == null) return;
		socket.current.emit("game:play_nope", { selected_card: [nopeCard.id] });
		setAction(null);
	};

	return (
		<GlobalLayout>
			<GameErrorNotifications
				messages={errorMessages}
				onDismiss={(id) =>
					setErrorMessages((prev) => prev.filter((e) => e.id !== id))
				}
			/>
			<div className="flex h-fit min-h-[70vh] w-full flex-col gap-5 bg-[url('https://img.freepik.com/free-vector/flat-design-wood-texture-illustration_23-2149273580.jpg?semt=ais_hybrid&w=740&q=80')] bg-cover">
				{!gameReady && <WaitinScreen />}

				{gameReady && (
					<>
						<DrawExplodingKittenModal
							card={drawExplodingKittenCard}
							isOpen={showDrawExplodingKittenModal}
							onClose={() => {
								setShowDrawExplodingKittenModal(false);
								setDrawExplodingKittenCard(null);
							}}
							hasDefuse={(player?.hand ?? []).some((c) => c.name === "defuse")}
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

						{canSelectPlayer && !spectatorOnly && (
							<div className="flex justify-center bg-primary">
								<div>
									<div>Select a player to active {action} card</div>
									<div>
										{opponents
											.filter((opponent) => opponent.isAlive)
											.map((opponent) => (
												<Fragment key={opponent.id}>
													<Button
														className="bg-background!"
														variant="primary"
														onClick={() => handleSelectPlayer(opponent.id)}
													>
														Select {opponent.name}
													</Button>
												</Fragment>
											))}
									</div>
								</div>
							</div>
						)}

						{gameError && (
							<div className="flex flex-row justify-between bg-background/80 p-[1%]">
								<p className="font-medium text-white">{gameError}</p>
								<Button
									variant="primary"
									className="rounded-none bg-primary! text-background!"
									onClick={() => setGameError(null)}
								>
									Close
								</Button>
							</div>
						)}

						{action === "select_nope_card_or_not" && (
							<div className="flex flex flex-row items-center justify-between bg-background/80 p-[1%]">
								{nopeData?.playedByName ?? "john"} played{" "}
								{nopeData?.cardName ?? "card"}
								{nopeData?.attackedPlayerName ??
									` on ${nopeData?.attackedPlayerName ?? "Joe"}`}
								<div className="flex flex-row items-center justify-center gap-2">
									<Button
										variant="primary"
										className="rounded-none bg-primary! text-background!"
										onClick={hanldePlayNopeCard}
									>
										Play Nope Card
									</Button>
									<Button
										variant="primary"
										className="rounded-none bg-white text-background!"
										onClick={() => handleRefuseToPlayNope()}
									>
										Cancel
									</Button>
								</div>
							</div>
						)}

						<div className="flex flex-col items-center justify-center">
							{/* <CountdownTimer playersTimeLimit={playersTimeLimit} /> */}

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
	);
}
