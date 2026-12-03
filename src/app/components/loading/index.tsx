import { ClassName } from '@/types/react';
import { Progress, Spinner } from '@/app/components/ui';

type Props =
	| { isCad: true; progress: number }
	| ({ isCad?: undefined | false } & ClassName);
const Loader = (props: Props) => {
	if (!props.isCad) {
		return <Spinner {...props} />;
	}

	if (props.progress === undefined) return;
	return <Progress value={props.progress * 100} />;
};

export default Loader;
