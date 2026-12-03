import { dialog, tooltip } from './ui';

type Props =
	| {
			mode: 'popup';
			trigger: React.ReactNode;
			content: React.ReactNode;
			tip?: string;
			disabled?: boolean;
			title?: string;
			description?: string;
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
				<dialog.Content className='flex flex-col content-between bg-card min-w-[80vw] h-[80vh] p-8'>
					<dialog.Title className='text-center'>
						{props.title}
					</dialog.Title>
					<div className='grow'>{props.content}</div>
					<dialog.Description className='text-center hidden'>
						{props.description}
					</dialog.Description>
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
