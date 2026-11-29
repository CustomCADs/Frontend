import GalleryCad from './gallery';
import EditorCad from './editor';
import CartCad from './cart';

type Props = { cadId: string } & (
	| { type: 'gallery' }
	| { type: 'editor' }
	| { type: 'purchase' }
);
const Cad = (props: Props) => {
	switch (props.type) {
		case 'gallery':
			return <GalleryCad {...props} />;
		case 'editor':
			return <EditorCad {...props} />;
		case 'purchase':
			return <CartCad {...props} />;
		default:
	}
};

export default Cad;
