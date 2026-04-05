import { useState } from 'react';
import { api } from '../api';
import { Search, MapPin, Building2, Truck, Map } from 'lucide-react';

export default function Pincode() {
  const [pincode, setPincode] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const search = async () => {
    if (pincode.trim().length < 4) return setError('Please enter a valid pincode');
    setError('');
    setLoading(true);
    setResults(null);
    try {
      const data = await api.getPincodeDetails(pincode.trim());
      if (data.message) setError(data.message);
      else setResults(data);
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Pincode Lookup</h1>
        <p className="text-slate-400 mt-1">Get full details of any Indian pincode</p>
      </div>

      {/* Search Box */}
      <div className="glass-card p-6 mb-6">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Enter pincode (e.g. 400001)"
            value={pincode}
            onChange={e => setPincode(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && search()}
            maxLength={6}
            className="input-field text-lg font-mono flex-1"
          />
          <button onClick={search} disabled={loading} className="btn-primary flex items-center gap-2 px-8">
            <Search size={18} />
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
        {error && <p className="text-rose-400 text-sm mt-3">{error}</p>}
      </div>

      {/* Results */}
      {results && results.length > 0 && (
        <div>
          {/* Summary badge */}
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-600/20 border border-indigo-500/30 rounded-full px-4 py-1.5 text-indigo-400 text-sm font-medium">
              📮 Pincode: {pincode}
            </div>
            <div className="text-slate-400 text-sm">{results.length} office(s) found</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {results.map((r, i) => (
              <div key={i} className="glass-card p-5 hover:border-indigo-500/40 transition-all duration-300">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 bg-indigo-600/20 rounded-xl flex items-center justify-center shrink-0">
                    <Building2 size={18} className="text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-base leading-tight">{r.office}</h3>
                    <span className={`text-xs font-medium mt-1 inline-block px-2 py-0.5 rounded-full ${
                      r.deliveryStatus === 'Delivery'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}>
                      {r.deliveryStatus || 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center gap-2 text-slate-300">
                    <MapPin size={14} className="text-indigo-400 shrink-0" />
                    <span className="font-mono text-indigo-400 font-semibold">{r.pincode}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <Truck size={14} className="text-slate-500 shrink-0" />
                    <span>{r.district}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <Map size={14} className="text-slate-500 shrink-0" />
                    <span>{r.state}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!results && !loading && (
        <div className="glass-card p-16 text-center">
          <div className="w-20 h-20 bg-indigo-600/10 rounded-3xl flex items-center justify-center mx-auto mb-4">
            <MapPin size={36} className="text-indigo-500" />
          </div>
          <h3 className="text-white font-semibold text-lg mb-2">Enter a Pincode</h3>
          <p className="text-slate-500 text-sm">Type any 6-digit Indian pincode above and press Search</p>
        </div>
      )}
    </div>
  );
}
