import { motion } from "framer-motion";
import type { ControlDirection } from "../../types";

interface GamePadAnalogProps {
	onDirectionChange: (direction: ControlDirection | null) => void;
}

export const GamePadAnalog: React.FC<GamePadAnalogProps> = ({
	onDirectionChange,
}) => {
	const DEAD_ZONE = 12;

	const getDirection = (offset: {
		x: number;
		y: number;
	}): ControlDirection | null => {
		const { x, y } = offset;
		const direction: ControlDirection = new Set();
		if (x > DEAD_ZONE) direction.add("right");
		if (x < -DEAD_ZONE) direction.add("left");
		if (y > DEAD_ZONE) direction.add("down");
		if (y < -DEAD_ZONE) direction.add("up");
		return direction.size > 0 ? direction : null;
	};

	return (
		<div className="flex h-22 w-22 rounded-full bg-gray-300/80 p-4">
			<motion.div
				drag={true}
				onDrag={(_e, p) => {
					onDirectionChange(getDirection(p.offset));
				}}
				onDragEnd={() => onDirectionChange(null)}
				dragElastic={0.2}
				dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
				className="m-auto h-full w-full rounded-full bg-gray-500/80"
			/>
		</div>
	);
};
