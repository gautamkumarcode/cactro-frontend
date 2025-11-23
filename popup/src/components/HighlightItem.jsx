import { useState } from "react";
import { isApiKeyConfigured } from "../config/api";
import { generateSummary } from "../services/openai";

function HighlightItem({ highlight, onDelete, onUpdate }) {
	const [isExpanded, setIsExpanded] = useState(false);
	const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
	const [showSummary, setShowSummary] = useState(false);

	const formatDate = (timestamp) => {
		const date = new Date(timestamp);
		const now = new Date();
		const diff = now - date;
		const days = Math.floor(diff / (1000 * 60 * 60 * 24));

		if (days === 0) return "Today";
		if (days === 1) return "Yesterday";
		if (days < 7) return `${days} days ago`;

		return date.toLocaleDateString([], { month: "short", day: "numeric" });
	};

	const truncateText = (text, maxLength = 120) => {
		if (text.length <= maxLength) return text;
		return text.substring(0, maxLength) + "...";
	};

	const openUrl = () => {
		chrome.tabs.create({ url: highlight.url });
	};

	const handleGenerateSummary = async () => {
		if (!isApiKeyConfigured()) {
			alert("Please configure your OpenAI API key in src/config/api.js");
			return;
		}

		setIsGeneratingSummary(true);
		try {
			const summary = await generateSummary(highlight.text, highlight.domain);
			onUpdate(highlight.id, { summary });
			setShowSummary(true);
		} catch (error) {
			console.error("Error generating summary:", error);
			alert(`Failed to generate summary: ${error.message}`);
		} finally {
			setIsGeneratingSummary(false);
		}
	};

	return (
		<div className="group bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200 p-5 hover:shadow-xl hover:shadow-indigo-100/50 transition-all duration-300 hover:border-indigo-300">
			{/* Header */}
			<div className="flex items-start justify-between mb-4">
				<div className="flex-1 min-w-0">
					<h3 className="text-base font-bold text-slate-800 mb-2 line-clamp-2 leading-snug">
						{highlight.title}
					</h3>
					<div className="flex items-center gap-2 flex-wrap">
						<div className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 rounded-lg">
							<svg
								className="w-3.5 h-3.5 text-indigo-500"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24">
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"
								/>
							</svg>
							<p className="text-xs font-semibold text-indigo-700 truncate max-w-[160px]">
								{highlight.domain}
							</p>
						</div>
						<div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
							<svg
								className="w-3.5 h-3.5"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24">
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
							<span>{formatDate(highlight.timestamp)}</span>
						</div>
					</div>
				</div>
				<button
					onClick={() => onDelete(highlight.id)}
					className="ml-3 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200 opacity-0 group-hover:opacity-100"
					title="Delete highlight">
					<svg
						className="w-4 h-4"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24">
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
						/>
					</svg>
				</button>
			</div>

			{/* Highlight Text */}
			<div className="mb-4">
				<div className="relative bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50 border-l-4 border-indigo-400 p-4 rounded-r-xl">
					<svg
						className="absolute top-2 left-2 w-4 h-4 text-indigo-300"
						fill="currentColor"
						viewBox="0 0 24 24">
						<path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
					</svg>
					<p className="text-sm text-slate-700 leading-relaxed pl-4">
						{isExpanded ? highlight.text : truncateText(highlight.text)}
					</p>
				</div>
				{highlight.text.length > 120 && (
					<button
						onClick={() => setIsExpanded(!isExpanded)}
						className="text-xs text-indigo-600 hover:text-indigo-700 mt-2.5 font-semibold flex items-center gap-1 hover:gap-2 transition-all">
						{isExpanded ? (
							<>
								<svg
									className="w-3.5 h-3.5"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24">
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M5 15l7-7 7 7"
									/>
								</svg>
								Show less
							</>
						) : (
							<>
								<svg
									className="w-3.5 h-3.5"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24">
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M19 9l-7 7-7-7"
									/>
								</svg>
								Read more
							</>
						)}
					</button>
				)}
			</div>

			{/* AI Summary Section */}
			{highlight.summary && (
				<div className="mb-4 overflow-hidden rounded-xl border border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50">
					<div
						className="flex items-center justify-between p-3 cursor-pointer hover:bg-white/50 transition-colors"
						onClick={() => setShowSummary(!showSummary)}>
						<div className="flex items-center gap-2">
							<div className="w-7 h-7 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
								<svg
									className="w-4 h-4 text-white"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24">
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M13 10V3L4 14h7v7l9-11h-7z"
									/>
								</svg>
							</div>
							<h4 className="text-sm font-bold text-purple-800">AI Summary</h4>
						</div>
						<button className="flex items-center gap-1 text-xs text-purple-600 hover:text-purple-700 font-semibold bg-white/70 px-2.5 py-1.5 rounded-lg transition-all">
							{showSummary ? (
								<>
									Hide
									<svg
										className="w-3.5 h-3.5"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24">
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M5 15l7-7 7 7"
										/>
									</svg>
								</>
							) : (
								<>
									Show
									<svg
										className="w-3.5 h-3.5"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24">
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M19 9l-7 7-7-7"
										/>
									</svg>
								</>
							)}
						</button>
					</div>
					{showSummary && (
						<div className="px-4 pb-4">
							<div className="bg-white/80 p-3 rounded-lg border border-purple-100">
								<p className="text-sm text-slate-700 leading-relaxed">
									{highlight.summary}
								</p>
							</div>
						</div>
					)}
				</div>
			)}

			{/* AI Summary Button */}
			{!highlight.summary && isApiKeyConfigured() && (
				<div className="mb-4">
					<button
						onClick={handleGenerateSummary}
						disabled={isGeneratingSummary}
						className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 hover:via-indigo-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all duration-200 shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]">
						{isGeneratingSummary ? (
							<>
								<div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
								Generating Summary...
							</>
						) : (
							<>
								<svg
									className="w-4 h-4"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24">
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M13 10V3L4 14h7v7l9-11h-7z"
									/>
								</svg>
								Generate AI Summary
							</>
						)}
					</button>
				</div>
			)}

			{/* Show button even if API key not configured */}
			{!highlight.summary && !isApiKeyConfigured() && (
				<div className="mb-4">
					<button
						onClick={() =>
							alert("Please configure your OpenAI API key in src/config/api.js")
						}
						className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all duration-200 border border-slate-200">
						<svg
							className="w-4 h-4"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24">
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
							/>
						</svg>
						Generate AI Summary (API Key Required)
					</button>
				</div>
			)}

			{/* Footer */}
			<div className="flex items-center justify-end pt-3 border-t border-slate-100">
				<button
					onClick={openUrl}
					className="flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-700 font-semibold bg-indigo-50 hover:bg-indigo-100 px-3 py-2 rounded-lg transition-all duration-200 hover:gap-2">
					<span>Visit Page</span>
					<svg
						className="w-3.5 h-3.5"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24">
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
						/>
					</svg>
				</button>
			</div>
		</div>
	);
}

export default HighlightItem;
