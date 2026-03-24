import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export default function Navbar() {
    return (
        <nav className="sticky top-0 z-50 w-full glass border-b border-gray-200 dark:border-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    <div className="flex items-center gap-2">
                        <GraduationCap className="h-8 w-8 text-primary" />
                        <span className="font-bold text-xl tracking-tight text-foreground">
                            Decoding<span className="text-primary">Factors</span>
                        </span>
                    </div>
                    <div className="hidden sm:flex items-center gap-8">
                        <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">Home</Link>
                        <Link href="#dashboard" className="text-sm font-medium hover:text-primary transition-colors">Literature Explorer</Link>
                        <Link href="#findings" className="text-sm font-medium hover:text-primary transition-colors">Key Findings</Link>
                    </div>
                    <div className="flex items-center gap-4">
                        <button className="bg-primary hover:opacity-90 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-emerald-500/20 active:scale-95">
                            Get Involved
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
}
