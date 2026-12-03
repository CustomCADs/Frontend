import { Link } from '@tanstack/react-router';
import { GalleryVertical } from 'lucide-react';
import {
	useCommonTranslations,
	useEmptyTranslations,
} from '@/app/hooks/locales/translations/common';
import { useAuthStore } from '@/app/hooks/stores/useAuthStore';
import { Button, empty, tooltip } from '@/app/components/ui';

type Props = {
	media?: boolean;
	title?: boolean;
	description?: boolean;
	link?: boolean;
};
const Empty = ({ media, title, description, link }: Props) => {
	const tRoles = useCommonTranslations('roles');
	const tEmpty = useEmptyTranslations('purchases');

	const store = useAuthStore();
	const disabled = store.authn && !store.is.customer;

	return (
		<empty.Root>
			<empty.Header>
				{media && (
					<empty.Media variant='icon'>
						<GalleryVertical />
					</empty.Media>
				)}

				{title && (
					<empty.Title className='text-base md:text-lg'>
						{tEmpty('title')}
					</empty.Title>
				)}
				{description && (
					<empty.Description>
						{tEmpty('description')}
					</empty.Description>
				)}
			</empty.Header>

			<empty.Content>
				{link && (
					<tooltip.Root>
						<tooltip.Trigger>
							<Button tag='span' disabled={disabled}>
								<Link to='/gallery'>{tEmpty('link')}</Link>
							</Button>
						</tooltip.Trigger>
						{disabled && (
							<tooltip.Content>
								{tEmpty('tooltip', {
									role: tRoles(store.authz),
								})}
							</tooltip.Content>
						)}
					</tooltip.Root>
				)}
			</empty.Content>
		</empty.Root>
	);
};

export default Empty;
