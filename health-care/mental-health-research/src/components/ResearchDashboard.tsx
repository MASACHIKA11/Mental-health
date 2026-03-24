"use client";
import { useState, useMemo } from 'react';
import { Search, Filter, SlidersHorizontal, LayoutGrid, List } from 'lucide-react';
import { cn } from '@/lib/utils';
import ResearchCard from './ResearchCard';
import researchDataRaw from '../data/research_data.json';

const researchData = researchDataRaw as any[];

const ALL_CATEGORIES = Array.from(
    new Set(researchData.flatMap(item => item.categories))
).filter(Boolean);

export default function ResearchDashboard() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [sortBy, setSortBy] = useState('newest');

    const filteredData = useMemo(() => {
        let results = researchData.filter(item => {
            const matchesSearch =
                item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.abstract?.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesCategory =
                selectedCategory === 'All' ||
                item.categories?.includes(selectedCategory);

            return matchesSearch && matchesCategory;
        });

        if (sortBy === 'newest') {
            results.sort((a, b) => (b.year || '').localeCompare(a.year || ''));
        } else if (sortBy === 'oldest') {
            results.sort((a, b) => (a.year || '').localeCompare(b.year || ''));
        } else if (sortBy === 'title') {
            results.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        }

        return results;
    }, [searchQuery, selectedCategory, sortBy]);

    return (
        <section id="dashboard" className="py-24 bg-background-soft dark:bg-gray-950/40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div>
                        <h2 className="text-3xl font-bold mb-3">Literature Explorer</h2>
                        <p className="text-gray-600 dark:text-gray-400">Search and filter through {researchData.length} indexed publications.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="relative group/search">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within/search:text-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="Search research paper..."
                                className="pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-primary transition-all w-full sm:w-80 shadow-sm"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <div className="flex items-center gap-2 bg-white dark:bg-gray-900 p-1 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
                            <select
                                className="bg-transparent text-sm py-1.5 px-3 focus:outline-none cursor-pointer"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option value="newest">Newest</option>
                                <option value="oldest">Oldest</option>
                                <option value="title">A-Z</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Categories */}
                <div className="flex overflow-x-auto pb-6 mb-8 gap-2 no-scrollbar">
                    <button
                        onClick={() => setSelectedCategory('All')}
                        className={cn(
                            "px-6 py-2.5 rounded-2xl text-sm font-bold whitespace-nowrap transition-all border",
                            selectedCategory === 'All'
                                ? "bg-primary text-white border-primary shadow-xl shadow-emerald-500/20"
                                : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:border-primary/50"
                        )}
                    >
                        All Papers
                    </button>
                    {ALL_CATEGORIES.map(cat => (
                        <button
                            key={cat as string}
                            onClick={() => setSelectedCategory(cat as string)}
                            className={cn(
                                "px-6 py-2.5 rounded-2xl text-sm font-bold whitespace-nowrap transition-all border",
                                selectedCategory === cat
                                    ? "bg-primary text-white border-primary shadow-xl shadow-emerald-500/20"
                                    : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:border-primary/50"
                            )}
                        >
                            {cat as string}
                        </button>
                    ))}
                </div>

                {/* Results Info */}
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100 dark:border-gray-900">
                    <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
                        Showing {filteredData.length} Result{filteredData.length !== 1 && 's'}
                    </span>
                    <div className="flex items-center gap-2">
                        <button className="p-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-lg text-primary shadow-sm"><LayoutGrid className="h-4 w-4" /></button>
                        <button className="p-2 hover:bg-white dark:hover:bg-gray-900 rounded-lg text-gray-400 transition-colors"><List className="h-4 w-4" /></button>
                    </div>
                </div>

                {/* Grid/List of Results */}
                {filteredData.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredData.map((item, idx) => (
                            <ResearchCard
                                key={item.id}
                                title={item.title}
                                author={item.author}
                                year={item.year}
                                abstract={item.abstract}
                                categories={item.categories}
                                url={item.url}
                                index={idx % 12} // For animation staggered delay
                            />
                        ))}
                    </div>
                ) : (
                    <div className="py-32 text-center">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-6">
                            <SlidersHorizontal className="h-6 w-6 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">No research found</h3>
                        <p className="text-gray-500">Try adjusting your search or filters to find what you're looking for.</p>
                        <button
                            onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                            className="mt-6 text-primary font-bold hover:underline"
                        >
                            Clear all filters
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
}
