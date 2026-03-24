import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import ResearchDashboard from '@/components/ResearchDashboard';
import Footer from '@/components/Footer';
import { Lightbulb, Users, GraduationCap, BarChart3 } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen selection:bg-indigo-100 selection:text-primary">
      <Navbar />

      <main>
        <Hero />

        {/* Why this matters section */}
        <section id="findings" className="py-24 bg-white dark:bg-black">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-extrabold mb-4 tracking-tight">Key Research Insights</h2>
              <div className="w-20 h-1.5 bg-primary mx-auto rounded-full mb-8"></div>
              <p className="max-w-2xl mx-auto text-gray-600 dark:text-gray-400 italic text-lg leading-relaxed">
                &quot;Findings highlight that higher educational level, superior socioeconomic background, and increased awareness significantly improve attitudes towards mental health treatment.&quot;
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  icon: BarChart3,
                  title: "41 Published Works",
                  desc: "Comprehensive bibliography spanning from 2016 to 2025, covering global perspectives."
                },
                {
                  icon: Users,
                  title: "Demographic Focus",
                  desc: "Specialized focus on Asian international students, a critical yet under-studied population."
                },
                {
                  icon: GraduationCap,
                  title: "Educational Gap",
                  desc: "Evidence-based insights into how academic environments influence help-seeking behaviors."
                },
                {
                  icon: Lightbulb,
                  title: "Policy Implications",
                  desc: "Strategic recommendations for university counseling centers to develop targeted interventions."
                }
              ].map((item, idx) => (
                <div key={idx} className="group p-10 rounded-[32px] bg-gray-50 dark:bg-gray-900 border border-transparent hover:border-emerald-100 dark:hover:border-emerald-900/40 hover:bg-white dark:hover:bg-gray-800 transition-all duration-500 shadow-sm hover:shadow-xl">
                  <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center mb-10 shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-transform">
                    <item.icon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-4">{item.title}</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <ResearchDashboard />

        {/* Call to action or secondary info */}
        <section className="py-32 bg-primary relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-white opacity-5 -skew-x-12 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-1/4 h-1/2 bg-black opacity-5 skew-x-12 -translate-x-1/2"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
            <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-8 tracking-tight">Join the Research Initiative</h2>
            <p className="max-w-2xl mx-auto text-emerald-50 text-xl mb-12 leading-relaxed font-medium">
              We are continuously updating our database with the latest findings. Are you a researcher in this field? Contribute your work to our collection.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button className="px-10 py-5 bg-white text-primary rounded-2xl font-bold hover:bg-emerald-50 transition-all shadow-2xl shadow-black/10 active:scale-95">
                Submit Research
              </button>
              <button className="px-10 py-5 bg-transparent text-white border-2 border-emerald-400 rounded-2xl font-bold hover:bg-emerald-500 transition-all active:scale-95">
                Download Dataset (BIB)
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
