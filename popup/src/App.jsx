import { useEffect, useState } from "react";
import HighlightList from "./components/HighlightList";
import { isApiKeyConfigured } from "./config/api";
import {
	deleteHighlight,
	getHighlights,
	updateHighlight,
} from "./utils/storage";

function App() {
	const [highlights, setHighlights] = useState([]);
	const [loading, setLoading] = useState(true);
	const [searchQuery, setSearchQuery] = useState("");

	useEffect(() => {
		loadHighlights();

		const messageListener = (message) => {
			if (message.type === "HIGHLIGHT_SAVED") {
				loadHighlights();
			}
		};

		chrome.runtime.onMessage.addListener(messageListener);

		return () => {
			chrome.runtime.onMessage.removeListener(messageListener);
		};
	}, []);

	const loadHighlights = async () => {
		try {
			const highlightData = await getHighlights();
			setHighlights(highlightData);
		} catch (error) {
			console.error("Error loading highlights:", error);
		} finally {
			setLoading(false);
		}
	};

	const handleDeleteHighlight = async (id) => {
		try {
			await deleteHighlight(id);
			setHighlights(highlights.filter((h) => h.id !== id));
		} catch (error) {
			console.error("Error deleting highlight:", error);
		}
	};

	const handleUpdateHighlight = async (id, updates) => {
		try {
			await updateHighlight(id, updates);
			setHighlights(
				highlights.map((h) => (h.id === id ? { ...h, ...updates } : h))
			);
		} catch (error) {
			console.error("Error updating highlight:", error);
		}
	};

	const clearAllHighlights = async () => {
		if (window.confirm("Are you sure you want to delete all highlights?")) {
			try {
				await chrome.storage.local.set({ highlights: [] });
				setHighlights([]);
			} catch (error) {
				console.error("Error clearing highlights:", error);
			}
		}
	};

	const filteredHighlights = highlights.filter(
		(h) =>
			h.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
			h.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
			h.domain.toLowerCase().includes(searchQuery.toLowerCase())
	);

	const highlightsWithSummaries = highlights.filter((h) => h.summary).length;

	return (
		<div className="w-full h-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col">
			{/* Modern Header */}
			<div className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60 shadow-sm">
				<div className="p-4">
					<div className="flex items-center justify-between mb-3">
						<div className="flex items-center gap-3">
							<div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
								<svg
									className="w-5 h-5 text-white"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24">
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
									/>
								</svg>
							</div>
							<div>
								<h1 className="text-lg font-bold text-slate-800">
									My Highlights
								</h1>
								<p className="text-xs text-slate-500">
									{highlights.length} total • {highlightsWithSummaries} with AI
								</p>
							</div>
						</div>

						{highlights.length > 0 && (
							<button
								onClick={clearAllHighlights}
								className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
								title="Clear all">
								<svg
									className="w-5 h-5"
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
						)}
					</div>

					{/* Search Bar */}
					{highlights.length > 0 && (
						<div className="relative">
							<input
								type="text"
								placeholder="Search highlights..."
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
							/>
							<svg
								className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24">
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
								/>
							</svg>
							{searchQuery && (
								<button
									onClick={() => setSearchQuery("")}
									className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
									<svg
										className="w-4 h-4"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24">
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M6 18L18 6M6 6l12 12"
										/>
									</svg>
								</button>
							)}
						</div>
					)}

					{/* API Key Warning */}
					{!isApiKeyConfigured() && highlights.length > 0 && (
						<div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
							<div className="flex items-start gap-2">
								<svg
									className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24">
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
									/>
								</svg>
								<p className="text-xs text-amber-800">
									Configure API key in{" "}
									<code className="bg-amber-100 px-1.5 py-0.5 rounded text-amber-900 font-mono">
										api.js
									</code>{" "}
									for AI features
								</p>
							</div>
						</div>
					)}
				</div>
			</div>

			{/* Content */}
			<div className="flex-1 overflow-hidden">
				{loading ? (
					<div className="flex flex-col items-center justify-center h-full p-6">
						<div className="relative">
							<div className="w-12 h-12 border-4 border-slate-200 rounded-full"></div>
							<div className="absolute top-0 left-0 w-12 h-12 border-4 border-indigo-500 rounded-full animate-spin border-t-transparent"></div>
						</div>
						<p className="text-sm text-slate-600 mt-4 font-medium">
							Loading highlights...
						</p>
					</div>
				) : highlights.length === 0 ? (
					<div className="flex flex-col items-center justify-center h-full text-center p-8">
						<div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
							<svg
								className="w-10 h-10 text-indigo-600"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24">
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={1.5}
									d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
								/>
							</svg>
						</div>
						<h3 className="text-lg font-bold text-slate-800 mb-2">
							No highlights yet
						</h3>
						<p className="text-sm text-slate-500 mb-4 max-w-xs">
							Start saving your favorite text snippets from any webpage
						</p>
						<div className="flex items-center gap-2 text-xs text-slate-600 bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200">
							<span className="font-medium">Select text</span>
							<span className="text-slate-400">→</span>
							<span className="font-medium">Right-click</span>
							<span className="text-slate-400">→</span>
							<span className="font-medium">Save</span>
						</div>
					</div>
				) : filteredHighlights.length === 0 ? (
					<div className="flex flex-col items-center justify-center h-full text-center p-8">
						<div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
							<svg
								className="w-8 h-8 text-slate-400"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24">
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
								/>
							</svg>
						</div>
						<h3 className="text-base font-semibold text-slate-700 mb-1">
							No results found
						</h3>
						<p className="text-sm text-slate-500">
							Try a different search term
						</p>
					</div>
				) : (
					<HighlightList
						highlights={filteredHighlights}
						onDelete={handleDeleteHighlight}
						onUpdate={handleUpdateHighlight}
					/>
				)}
			</div>
		</div>
	);
}

export default App;
