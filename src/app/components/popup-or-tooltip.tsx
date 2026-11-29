import { dialog, tooltip } from './ui';

type Props =
	| {
			mode: 'popup';
			trigger: React.ReactNode;
			content: React.ReactNode;
			tip?: string;
			disabled?: boolean;
	  }
	| {
			mode: 'tooltip';
			trigger: React.ReactNode;
			tip: string;
			disabled?: boolean;
	  };
const PopupOrTooltip = ({ trigger, disabled, ...props }: Props) => {
	if (props.mode === 'tooltip') {
		if (!disabled) return trigger;

		return (
			<tooltip.Root>
				<tooltip.Trigger>{trigger}</tooltip.Trigger>
				<tooltip.Content className='text-sm'>
					{props.tip}
				</tooltip.Content>
			</tooltip.Root>
		);
	}

	if (!disabled)
		return (
			<dialog.Root>
				<dialog.Trigger disabled={disabled}>{trigger}</dialog.Trigger>
				<dialog.Content className='bg-card min-w-[80vw] h-[80vh] p-8'>
					{props.content}
				</dialog.Content>
			</dialog.Root>
		);

	if (!!props.tip)
		return (
			<tooltip.Root>
				<tooltip.Trigger>{trigger}</tooltip.Trigger>
				<tooltip.Content className='text-sm'>
					{props.tip}
				</tooltip.Content>
			</tooltip.Root>
		);

	return trigger;
};

export default PopupOrTooltip;
