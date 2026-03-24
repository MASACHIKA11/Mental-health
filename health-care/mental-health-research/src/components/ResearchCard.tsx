import { motion } from 'framer-motion';
import { Calendar, User, ExternalLink, Hash } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResearchCardProps {
    title: string;
    author: string;
    year: string;
    abstract: string;
    categories: string[];
    url?: string;
    index: number;
}

export default function ResearchCard({ title, author, year, abstract, categories, url, index }: ResearchCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            className="group relative h-full flex flex-col p-8 rounded-[32px] bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-2xl hover:shadow-emerald-500/5 transition-all duration-500"
        >
            <div className="flex gap-2 mb-6 flex-wrap">
                {categories.map((cat) => (
                    <span
                        key={cat}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider border border-emerald-100 dark:border-emerald-800"
                    >
                        <Hash className="h-3 w-3" />
                        {cat}
                    </span>
                ))}
            </div>

            <h3 className="text-xl font-bold mb-3 line-clamp-2 group-hover:text-primary transition-colors cursor-pointer leading-tight">
                {title}
            </h3>

            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 line-clamp-3 leading-relaxed">
                {abstract || "No abstract available for this entry."}
            </p>

            <div className="mt-auto space-y-3 pt-6 border-t border-gray-50 dark:border-gray-800">
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm italic">
                    <User className="h-4 w-4 shrink-0" />
                    <span className="line-clamp-1">{author}</span>
                </div>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm font-medium">
                        <Calendar className="h-4 w-4" />
                        {year}
                    </div>
                    {url && (
                        <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-primary hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-all border border-transparent hover:border-emerald-100"
                        >
                            <ExternalLink className="h-4 w-4" />
                        </a>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
