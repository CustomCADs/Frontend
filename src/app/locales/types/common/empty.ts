export type Empty = {
	'common.empty.gallery': Template;
	'common.empty.cart': Template;
	'common.empty.purchases': Template;
};
type Template = {
	title: string;
	description: string;
	link: string;
	tooltip?: string;
};
