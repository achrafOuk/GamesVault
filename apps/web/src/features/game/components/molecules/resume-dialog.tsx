import { Button } from "@/components/atoms/button";
import { Dialog, DialogBody } from "@/components/atoms/dialog";
import { useMatchmakingContext } from "@/features/game/providers/matchmaking-provider";

interface ResumeDialogProps {
	a?: string;
}

export const ResumeDialog: React.FC<ResumeDialogProps> = () => {
	const { resumeGame, setResumeGame, leaveTeam, continueWithTeam } =
		useMatchmakingContext();
	return (
		<Dialog open={resumeGame} onOpenChange={setResumeGame}>
			<DialogBody>
				<div className={"flex flex-col p-4"}>
					<h3>You are already in a team</h3>
					<p>Would you like to resume your previous game?</p>
					<div className={"mt-4 flex gap-2"}>
						<Button
							onClick={() => {
								leaveTeam();
								setResumeGame(false);
							}}
							variant={"secondary"}
						>
							Leave
						</Button>
						<Button onClick={continueWithTeam}>Continue</Button>
					</div>
				</div>
			</DialogBody>
		</Dialog>
	);
};
