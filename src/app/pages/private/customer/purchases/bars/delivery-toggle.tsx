import { toggleGroup } from '@/app/components/ui';

const values = {
	no: 'No Delivery',
	'': 'Off',
	for: 'For Delivery',
};
type Value = keyof typeof values;

type Props = {
	value: Value;
	onChange: (value: Value) => void;
};
const DeliveryToggle = ({ value, onChange }: Props) => (
	<toggleGroup.Root
		type='single'
		className='border'
		value={value}
		onValueChange={onChange}
	>
		{Object.entries(values).map(([key, value]) => (
			<toggleGroup.Item
				key={key}
				value={key}
				variant='outline'
				size='lg'
				className='md:text-base hover:cursor-pointer'
			>
				{value}
			</toggleGroup.Item>
		))}
	</toggleGroup.Root>
);

export default DeliveryToggle;
