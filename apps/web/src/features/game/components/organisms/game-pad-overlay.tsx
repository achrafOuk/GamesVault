import { motion } from "framer-motion";
import type { ControlDirection } from "../../types";
import { GamePadAnalog } from "../atoms/game-pad-analog";

interface GamePadOverlayProps {
	onDirectionChange: (direction: ControlDirection | null) => void;
	onShootPressed: (isPressed: boolean) => void;
}

export const GamePadOverlay: React.FC<GamePadOverlayProps> = ({
	onDirectionChange,
	onShootPressed,
}) => {
	return (
		<div className="absolute z-10 flex h-full w-full">
			<div className="relative m-auto h-[80%] w-[80%]">
				<div className="absolute bottom-0 left-0">
					<GamePadAnalog onDirectionChange={onDirectionChange} />
				</div>
				<motion.div
					onPointerDown={() => onShootPressed(true)}
					onPointerUp={() => onShootPressed(false)}
					onPointerCancel={() => onShootPressed(false)}
					onPointerLeave={() => onShootPressed(false)}
					className="absolute right-0 bottom-0 flex h-18 w-18 cursor-pointer items-center justify-center rounded-full bg-blue-400/80 shadow-sm"
				>
					<p className="font-medium text-xs">Shoot</p>
				</motion.div>
			</div>
		</div>
	);
};
