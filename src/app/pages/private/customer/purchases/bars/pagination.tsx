import { getRouteApi } from '@tanstack/react-router';
import * as limits from '@/app/constants/limits';
import UI from '@/app/components/search/pagination';

const Route = getRouteApi('/_private/purchases');

type Props = { count: number };
const Pagination = ({ count }: Props) => {
	const navigate = Route.useNavigate();
	const search = Route.useSearch();

	return (
		<UI
			total={count}
			defaultPagination={{
				page: search.page ?? 1,
				limit: search.limit ?? limits.GALLERY.default,
			}}
			navigate={({ page, limit }) =>
				navigate({
					search: (prev) => ({
						...prev,
						page,
						limit,
					}),
				})
			}
		/>
	);
};

export default Pagination;
