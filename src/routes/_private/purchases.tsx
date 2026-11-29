import { createFileRoute } from '@tanstack/react-router';
import { AllPurchasedCartsRequest, query } from '@customcads/react-sdk';
import z from 'zod';
import * as limits from '@/app/constants/limits';
import Purchases from '@/app/pages/private/customer/purchases';
import Skeleton from '@/app/pages/private/customer/purchases/skeleton';

const deliveryOptions = ['', 'no', 'for'] as const;
type DeliveryOption = (typeof deliveryOptions)[number];
const deliveryMap: Record<DeliveryOption, boolean | undefined> = {
	'': undefined,
	no: false,
	for: true,
};

export const Route = createFileRoute('/_private/purchases')({
	validateSearch: z.object({
		delivery: z.enum(deliveryOptions).optional(),
		paymentStatus: z.string().optional(),
		start: z.string().optional(),
		end: z.string().optional(),
		sortingType: z.string().optional(),
		sortingDirection: z.string().optional(),
		page: z.number().optional(),
		limit: z.number().optional(),
	}),
	component: () => <Purchases />,
	pendingComponent: () => <Skeleton />,
	loaderDeps: ({ search }) => ({
		hasDelvery: deliveryMap[search.delivery ?? ''],
		paymentStatus: search.paymentStatus,
		start: search.start,
		end: search.end,
		sortingType: search.sortingType,
		sortingDirection: search.sortingDirection,
		page: search.page ?? 1,
		limit: search.limit ?? limits.PURCHASES.default,
	}),
	loader: ({ deps, context: { queryClient } }) => {
		const requestParams: AllPurchasedCartsRequest = {
			sortingType: deps.sortingType,
			sortingDirection: deps.sortingDirection,
			paymentStatus: deps.paymentStatus,
			start: deps.start,
			end: deps.end,
			hasDelivery: deps.hasDelvery,
			page: deps.page,
			limit: deps.limit,
		};

		query.prefetchQuery(
			({ purchasedCarts }) => purchasedCarts.all(requestParams),
			queryClient,
		);

		return { requestParams };
	},
	head: () => ({ meta: [{ title: 'CustomCADs | Purchases' }] }),
});
