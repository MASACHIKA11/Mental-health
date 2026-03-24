import { GraduationCap, Github, Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-white dark:bg-black border-t border-gray-100 dark:border-gray-800 py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    <div className="col-span-1 md:col-span-2">
                        <div className="flex items-center gap-2 mb-6">
                            <GraduationCap className="h-8 w-8 text-primary" />
                            <span className="font-bold text-xl tracking-tight text-foreground">
                                Mental<span className="text-primary">Health</span>Research
                            </span>
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 max-w-sm mb-8 leading-relaxed">
                            Dedicated to exploring and decoding the complex factors influencing mental health outcomes among Asian international students.
                        </p>
                        <div className="flex gap-4">
                            <a href="#" className="p-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-400 hover:text-primary hover:border-primary/30 transition-all"><Github className="h-5 w-5" /></a>
                            <a href="#" className="p-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-400 hover:text-primary hover:border-primary/30 transition-all"><Twitter className="h-5 w-5" /></a>
                            <a href="#" className="p-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-400 hover:text-primary hover:border-primary/30 transition-all"><Linkedin className="h-5 w-5" /></a>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-bold mb-6">Navigation</h4>
                        <ul className="space-y-4 text-sm text-gray-500 dark:text-gray-400">
                            <li><a href="#" className="hover:text-primary transition-colors">Home</a></li>
                            <li><a href="#dashboard" className="hover:text-primary transition-colors">Literature Explorer</a></li>
                            <li><a href="#findings" className="hover:text-primary transition-colors">Key Findings</a></li>
                            <li><a href="#" className="hover:text-primary transition-colors">About Study</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-bold mb-6">Resources</h4>
                        <ul className="space-y-4 text-sm text-gray-500 dark:text-gray-400">
                            <li><a href="#" className="hover:text-primary transition-colors">BibTeX Dataset</a></li>
                            <li><a href="#" className="hover:text-primary transition-colors">Methodology</a></li>
                            <li><a href="#" className="hover:text-primary transition-colors">Contact Researchers</a></li>
                            <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium text-gray-400 uppercase tracking-widest">
                    <span>© 2024 Mental Health Research Project</span>
                    <span>Built with Next.js and Tailwind CSS</span>
                </div>
            </div>
        </footer>
    );
}
