import { Time } from '@/types/units';
import { getLanguageCookie, getTimeZoneCookie } from '@/lib/isomorphic/locale';

type AbsoluteOptions = {
	date?: string | Date;
	locale?: string;
	dateOnly?: boolean;
	timeOnly?: boolean;
};
export const format = ({
	date,
	locale = getLanguageCookie(),
	dateOnly = false,
	timeOnly = false,
}: AbsoluteOptions) =>
	date
		? new Date(date).toLocaleString(locale, {
				timeZone: getTimeZoneCookie(),
				hour12: false,
				year: timeOnly ? undefined : 'numeric',
				month: timeOnly ? undefined : '2-digit',
				day: timeOnly ? undefined : '2-digit',
				hour: dateOnly ? undefined : '2-digit',
				minute: dateOnly ? undefined : '2-digit',
				second: dateOnly ? undefined : '2-digit',
			})
		: null;

type RelativeOptions = {
	date: string;
	limit?: Exclude<Time, 'year'>;
	tTime: (key: Time, options: { count: number }) => string;
};
export const formatRelative = ({ date, limit, tTime }: RelativeOptions) => {
	const now = new Date();
	const seconds = Math.floor(
		(now.getTime() - new Date(date).getTime()) / 1000,
	);

	const times: Array<{ interval: Time; seconds: number }> = [
		{ interval: 'year', seconds: 60 * 60 * 24 * 365 },
		{ interval: 'month', seconds: 60 * 60 * 24 * 30 },
		{ interval: 'week', seconds: 60 * 60 * 24 * 7 },
		{ interval: 'day', seconds: 60 * 60 * 24 },
		{ interval: 'hour', seconds: 60 * 60 },
		{ interval: 'minute', seconds: 60 },
		{ interval: 'second', seconds: 1 },
	];

	if (limit) {
		const time = times.find((x) => x.interval === limit);
		if (!!time && seconds < time.seconds) {
			return `<1 ${limit} ago`;
		}
	}

	for (const time of times) {
		const count = Math.floor(seconds / time.seconds);

		if (count < 1) continue;
		return tTime(time.interval, { count });
	}

	return 'just now';
};
