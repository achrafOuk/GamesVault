export const dateDifference = (dateInput: Date | string | number): string => {
	const targetDate = new Date(dateInput);

	if (Number.isNaN(targetDate.getTime())) {
		return "";
	}

	const now = Date.now();
	const targetTime = targetDate.getTime();
	const diffMs = Math.max(0, now - targetTime);
	const min = Math.floor(diffMs / (1000 * 60));

	const hours = Math.floor(diffMs / (1000 * 60 * 60));
	const days = Math.floor(hours / 24);
	if (hours === 0 && min === 0) {
		return `now`;
	}

	if (days === 0 && hours !== 0) {
		return `${hours}h ago`;
	}

	if (days < 30 && days) {
		return `${days}d ago`;
	}

	if (min) {
		return `${min}m ago`;
	}

	return targetDate.toLocaleDateString();
};
