import HighlightItem from "./HighlightItem";

function HighlightList({ highlights, onDelete, onUpdate }) {
	return (
		<div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
			<div className="p-4 space-y-3">
				{highlights.map((highlight) => (
					<HighlightItem
						key={highlight.id}
						highlight={highlight}
						onDelete={onDelete}
						onUpdate={onUpdate}
					/>
				))}
			</div>
		</div>
	);
}

export default HighlightList;
