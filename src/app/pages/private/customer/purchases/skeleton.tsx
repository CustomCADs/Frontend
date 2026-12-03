import { Skeleton as SkeletonUI } from '@/app/components/ui';

const Item = ({ delay = 0 }: { delay?: number }) => (
	<div className='flex flex-col gap-y-2'>
		<div className='flex justify-between items-center'>
			<SkeletonUI
				className='basis-3/8 h-4'
				style={{ animationDelay: `${delay + 250}ms` }}
			/>
			<SkeletonUI
				className='basis-3/8 h-4'
				style={{ animationDelay: `${delay + 250}ms` }}
			/>
		</div>
		<SkeletonUI
			className='max-h-40 aspect-video'
			style={{ animationDelay: `${delay}ms` }}
		/>
		<div className='flex justify-around items-center'>
			<SkeletonUI
				className='basis-3/8 h-8'
				style={{ animationDelay: `${delay + 250}ms` }}
			/>
			<SkeletonUI
				className='basis-3/8 h-8'
				style={{ animationDelay: `${delay + 250}ms` }}
			/>
		</div>
	</div>
);

const List = ({ delays }: { delays: number[] }) => (
	<div className='w-full grid grid-cols-3 gap-x-16 gap-y-8'>
		{delays.map((x, i) => (
			<Item key={i} delay={x} />
		))}
	</div>
);

const Bars = () => (
	<div className='w-full flex justify-center items-center gap-x-6'>
		<SkeletonUI className='basis-1/8 h-10 delay-100' />
		<SkeletonUI className='basis-1/4 h-12 delay-200' />
		<SkeletonUI className='basis-1/8 h-10 delay-300' />
		<SkeletonUI className='ms-8 basis-1/14 md:basis-1/28 aspect-square delay-300' />
	</div>
);

const Skeleton = () => (
	<div className='flex flex-col justify-center items-center gap-y-20 py-10 px-20'>
		<Bars />
		<List delays={[...Array(6)].map((_, i) => (i + 1) * 100)} />
	</div>
);

export default Skeleton;
