import {useState} from "react";

export const useGameOptions = () => {
	const [time, setTime] = useState<number>(1);
	const [size, setSize] = useState<number>(2);

	return { time, setTime, size, setSize };
};
