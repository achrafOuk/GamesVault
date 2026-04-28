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
		return "now";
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

export const timeAgo = (date: Date): string => {
	const now = new Date();
	const diffMs = now.getTime() - date.getTime();
	
	const msMin = 60 * 1000;
	const msHour = msMin * 60;
	const msDay = msHour * 24;
	const msMon = msDay * 30;
	const msYr = msDay * 365;

	if (diffMs < msMin) return `${Math.trunc(diffMs / 1000)}s ago`;
	if (diffMs < msHour) return `${Math.trunc(diffMs / msMin)}min ago`;
	if (diffMs < msDay) return `${Math.trunc(diffMs / msHour)}h ago`;
	if (diffMs < msMon) return `${Math.trunc(diffMs / msDay)} days ago`;
	if (diffMs < msYr) return `${Math.trunc(diffMs / msMon)} months ago`;
	return `${Math.trunc(diffMs / msYr)} years ago`;
};
