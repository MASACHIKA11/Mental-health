"use client";
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Brain, Shield } from 'lucide-react';

export default function Hero() {
    return (
        <section className="relative overflow-hidden pt-20 pb-16 lg:pt-32 lg:pb-24">
            {/* Background patterns */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-60">
                <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-emerald-100 rounded-full blur-[130px] dark:bg-emerald-900/30"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-teal-100 rounded-full blur-[130px] dark:bg-teal-900/30"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold tracking-wider uppercase mb-8 border border-emerald-100 dark:border-emerald-800">
                        Correlational Survey Study 2024
                    </span>
                    <h1 className="text-5xl sm:text-7xl font-extrabold text-foreground tracking-tight mb-8 leading-[1.1]">
                        Decoding Factors Influencing <br />
                        <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                            Mental Health Help-Seeking
                        </span>
                    </h1>
                    <p className="max-w-2xl mx-auto text-lg sm:text-xl text-gray-600 dark:text-gray-400 mb-10 leading-relaxed">
                        Understanding the cultural, social, and personal dynamics affecting Asian international students in U.S. colleges.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
                        <a href="#dashboard" className="w-full sm:w-auto px-10 py-5 bg-primary text-white rounded-2xl font-bold shadow-2xl shadow-emerald-500/20 hover:opacity-90 transition-all flex items-center justify-center gap-2 group">
                            Explore Literature <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </a>
                        <a href="#findings" className="w-full sm:w-auto px-10 py-5 bg-white dark:bg-gray-950 text-foreground border border-gray-200 dark:border-gray-800 rounded-2xl font-bold hover:border-primary transition-all shadow-sm">
                            View Key Findings
                        </a>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className="mt-24 grid grid-cols-1 sm:grid-cols-3 gap-8"
                >
                    <div className="p-10 rounded-[32px] bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all group">
                        <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-900/40 rounded-2xl flex items-center justify-center mb-8 mx-auto group-hover:scale-110 transition-transform">
                            <Brain className="h-7 w-7 text-emerald-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-4">Stigma & Attitudes</h3>
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed italic">Examining how cultural perceptions shape the willingness to seek professional support.</p>
                    </div>

                    <div className="p-10 rounded-[32px] bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all group">
                        <div className="w-14 h-14 bg-teal-50 dark:bg-teal-900/40 rounded-2xl flex items-center justify-center mb-8 mx-auto group-hover:scale-110 transition-transform">
                            <BookOpen className="h-7 w-7 text-teal-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-4">Literacy & Awareness</h3>
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed italic">The impact of mental health knowledge on service utilization and accessibility.</p>
                    </div>

                    <div className="p-10 rounded-[32px] bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all group">
                        <div className="w-14 h-14 bg-amber-50 dark:bg-amber-900/40 rounded-2xl flex items-center justify-center mb-8 mx-auto group-hover:scale-110 transition-transform">
                            <Shield className="h-7 w-7 text-amber-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-4">Support Systems</h3>
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed italic">Evaluating the role of university counseling and social networks in student wellbeing.</p>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
