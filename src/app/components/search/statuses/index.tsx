/* eslint-disable func-style */
import { useEffect, useState } from 'react';
import { Funnel, X } from 'lucide-react';
import StatusesCombobox from './compobox';

type Props<Status> = {
	initial?: string;
	statuses?: Status[];
	getStatus: () => Status | undefined;
	updateStatus: (Status?: Status) => void;
};
function Statuses<Status extends string>({
	initial = 'Status',
	statuses,
	getStatus,
	updateStatus,
}: Props<Status>) {
	const statusParam = getStatus();
	const [status, setStatus] = useState(statusParam ?? initial);

	useEffect(() => {
		if (!statusParam) {
			setStatus(initial);
		}
	}, [initial, statusParam]);

	const handleSelect = (name?: string) => {
		if (!statuses) return;
		const status = statuses.find((c) => c === name);

		if (status) {
			setStatus(status);
			updateStatus(status);
		} else {
			setStatus(initial);
			updateStatus();
		}
	};

	return (
		<div className='flex items-center gap-x-2'>
			<Funnel className='w-5 h-5 md:w-5 md:h-5' />
			<StatusesCombobox
				current={status}
				options={(statuses ?? []).map((x) => ({
					value: x,
					label: x,
				}))}
				onSelect={handleSelect}
			>
				<span className='flex justify-between items-center gap-x-2 px-8 py-3 bg-secondary text-popover-foreground text-xs md:text-lg border-2 border-border rounded-2xl cursor-pointer select-none hover:brightness-80 transition duration-200'>
					{status}
				</span>
			</StatusesCombobox>
			{status !== initial && (
				<X
					onClick={() => handleSelect()}
					className='cursor-pointer w-5 h-5 md:w-5 md:h-5'
				/>
			)}
		</div>
	);
}

export default Statuses;
