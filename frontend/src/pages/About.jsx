import { MapPin, Database, Zap, Globe } from 'lucide-react';

const features = [
  { icon: Database, title: 'Live MongoDB Data', desc: '1,54,000+ pincode records from India Post directly from MongoDB Atlas.' },
  { icon: Zap, title: 'Fast API', desc: 'Node.js + Express backend with optimized queries and smart field mapping.' },
  { icon: Globe, title: 'All India Coverage', desc: 'Every state, district, taluk and post office across the entire country.' },
  { icon: MapPin, title: 'Pincode Lookup', desc: 'Instantly find office names, district and delivery status for any pincode.' },
];

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Hero */}
      <div className="glass-card p-10 text-center mb-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 to-violet-600/10" />
        <div className="relative">
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-indigo-600/30">
            <MapPin size={36} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">PinIndia</h1>
          <p className="text-slate-300 text-lg max-w-xl mx-auto leading-relaxed">
            A full-stack pincode explorer for India — built with React, Node.js, and MongoDB Atlas.
          </p>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="glass-card p-6 hover:border-indigo-500/30 transition-all duration-300">
            <div className="w-11 h-11 bg-indigo-600/20 rounded-xl flex items-center justify-center mb-4">
              <Icon size={20} className="text-indigo-400" />
            </div>
            <h3 className="text-white font-semibold mb-1.5">{title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      {/* Tech Stack */}
      <div className="glass-card p-6">
        <h2 className="text-white font-semibold text-lg mb-4">Tech Stack</h2>
        <div className="flex flex-wrap gap-2.5">
          {['React', 'Vite', 'Tailwind CSS', 'React Router', 'Recharts', 'Node.js', 'Express', 'MongoDB Atlas', 'Mongoose'].map(t => (
            <span key={t} className="px-3 py-1.5 bg-indigo-600/15 border border-indigo-500/20 text-indigo-400 rounded-lg text-sm font-medium">
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
