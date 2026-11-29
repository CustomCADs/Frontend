import { Link, LinkProps } from '@tanstack/react-router';
import { type LucideIcon } from 'lucide-react';
import { ClassName } from '@/types/react';
import { cn } from '@/lib/utils';

type Props = LinkProps & {
	Icon: LucideIcon;
	text?: string;
	clickable?: boolean;
	onClick?: VoidFunction;
	size?: number;
	disableAutoHideText?: boolean;
} & ClassName;
const CustomIcon = ({
	Icon,
	text,
	clickable = true,
	disableAutoHideText = false,
	size,
	...props
}: Props) => {
	const className = cn(
		'flex justify-center items-center gap-1 ease-in duration-200',
		clickable && 'cursor-pointer hover:text-muted-foreground',
		props.className,
	);
	const Wrapper = props.to ? Link : 'span';

	return (
		<Wrapper {...props} className={className}>
			<Icon size={size} />
			<span className={disableAutoHideText ? 'block' : 'hidden lg:block'}>
				{text}
			</span>
		</Wrapper>
	);
};

export default CustomIcon;
