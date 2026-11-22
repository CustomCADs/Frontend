type Props = { url: string; name: string };
export const download = ({ name, url }: Props) => {
	const a = document.createElement('a');
	a.href = url;
	a.download = name;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
};
