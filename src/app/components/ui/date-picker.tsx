import { useEffect, useState } from 'react';
import { DateRange } from 'react-day-picker';
import { addDays } from 'date-fns';
import { ChevronDownIcon } from 'lucide-react';
import * as dateTime from '@/app/utils/date-time';
import { Button, Calendar, popover } from './';

type MyDateRange = { start: string | undefined; end: string | undefined };

type Props = {
	getRange: () => DateRange;
	getLabel: (date: MyDateRange) => string;
	onRangeChosen?: (date: MyDateRange) => void;
};
export const DatePicker = ({ getRange, getLabel, onRangeChosen }: Props) => {
	const [range, setRange] = useState<DateRange>(
		getRange() ?? {
			from: addDays(new Date(), -30),
			to: new Date(),
		},
	);

	useEffect(() => {
		onRangeChosen?.({
			start: range.from?.toISOString() ?? undefined,
			end: range.to?.toISOString() ?? undefined,
		});
	}, [range]);

	const formattedRange: MyDateRange = {
		start: dateTime.format({ date: range.from, dateOnly: true }) ?? '',
		end: dateTime.format({ date: range.to, dateOnly: true }) ?? '',
	};
	const hasDates = range.from && range.to;

	return (
		<popover.Root>
			<popover.Trigger asChild>
				<Button
					variant='outline'
					data-empty={!hasDates}
					className='justify-between text-left font-normal data-[empty=true]:text-muted-foreground'
				>
					{getLabel(formattedRange)}
					<ChevronDownIcon />
				</Button>
			</popover.Trigger>
			<popover.Content className='w-auto p-0' align='start'>
				<Calendar
					mode='range'
					required
					selected={range}
					onSelect={setRange}
					defaultMonth={range?.from}
					numberOfMonths={2}
					disabled={(date) =>
						date > new Date() || date < new Date('1900-01-01')
					}
				/>
			</popover.Content>
		</popover.Root>
	);
};
