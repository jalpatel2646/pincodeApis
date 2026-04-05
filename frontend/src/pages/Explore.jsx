import { useEffect, useState, useCallback } from 'react';
import { api } from '../api';
import { Search, Download, ChevronLeft, ChevronRight, X } from 'lucide-react';

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export default function Explore() {
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [taluks, setTaluks] = useState([]);

  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedTaluk, setSelectedTaluk] = useState('');

  const [searchQ, setSearchQ] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [tableData, setTableData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const LIMIT = 20;
  const debouncedSearch = useDebounce(searchQ, 400);

  // Load states on mount
  useEffect(() => {
    api.getStates().then(setStates).catch(console.error);
  }, []);

  // Load districts when state changes
  useEffect(() => {
    setSelectedDistrict('');
    setSelectedTaluk('');
    setDistricts([]);
    setTaluks([]);
    if (selectedState) {
      api.getDistricts(selectedState).then(setDistricts).catch(console.error);
    }
  }, [selectedState]);

  // Load taluks when district changes
  useEffect(() => {
    setSelectedTaluk('');
    setTaluks([]);
    if (selectedState && selectedDistrict) {
      api.getTaluks(selectedState, selectedDistrict).then(setTaluks).catch(console.error);
    }
  }, [selectedDistrict]);

  // Fetch table data
  const fetchData = useCallback(() => {
    setLoading(true);
    const params = { page, limit: LIMIT };
    if (selectedState) params.state = selectedState;
    if (selectedDistrict) params.district = selectedDistrict;
    if (selectedTaluk) params.taluk = selectedTaluk;

    api.getPincodes(params)
      .then(res => { setTableData(res.data || []); setTotal(res.total || 0); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedState, selectedDistrict, selectedTaluk, page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Search suggestions
  useEffect(() => {
    if (debouncedSearch.length >= 2) {
      api.search(debouncedSearch).then(data => { setSuggestions(data); setShowSuggestions(true); });
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [debouncedSearch]);

  const totalPages = Math.ceil(total / LIMIT);

  const clearFilters = () => {
    setSelectedState(''); setSelectedDistrict(''); setSelectedTaluk('');
    setSearchQ(''); setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Explore Pincodes</h1>
        <p className="text-slate-400 mt-1">Browse and filter India's pincode data</p>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search by office, pincode, district..."
          value={searchQ}
          onChange={e => setSearchQ(e.target.value)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          className="input-field pl-11 text-base"
        />
        {/* Suggestions Dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 glass-card overflow-hidden z-50 shadow-2xl">
            {suggestions.map((s, i) => (
              <div
                key={i}
                className="px-4 py-3 hover:bg-white/10 cursor-pointer border-b border-white/5 last:border-0 transition-colors"
                onMouseDown={() => { setSearchQ(s.pincode); setShowSuggestions(false); }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-white font-medium text-sm">{s.office}</span>
                    <span className="text-slate-400 text-xs ml-2">— {s.district}, {s.state}</span>
                  </div>
                  <span className="text-indigo-400 font-mono text-sm">{s.pincode}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filter Panel */}
      <div className="glass-card p-5 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-slate-400 font-medium block mb-1.5">State</label>
            <select className="select-field" value={selectedState} onChange={e => { setSelectedState(e.target.value); setPage(1); }}>
              <option value="">All States</option>
              {states.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 font-medium block mb-1.5">District</label>
            <select className="select-field" value={selectedDistrict} onChange={e => { setSelectedDistrict(e.target.value); setPage(1); }} disabled={!selectedState}>
              <option value="">All Districts</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 font-medium block mb-1.5">Taluk / Office</label>
            <select className="select-field" value={selectedTaluk} onChange={e => { setSelectedTaluk(e.target.value); setPage(1); }} disabled={!selectedDistrict}>
              <option value="">All Taluks</option>
              {taluks.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <div className="flex items-center justify-between mt-4">
          <p className="text-slate-400 text-sm">
            <span className="text-white font-semibold">{total.toLocaleString()}</span> records found
          </p>
          <div className="flex items-center gap-3">
            {(selectedState || selectedDistrict || selectedTaluk) && (
              <button onClick={clearFilters} className="btn-secondary text-sm flex items-center gap-1.5">
                <X size={14} /> Clear
              </button>
            )}
            <a
              href={api.getExportUrl(selectedState)}
              download
              className="btn-primary text-sm flex items-center gap-1.5"
            >
              <Download size={14} /> Export CSV
            </a>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                {['Pincode', 'Office Name', 'Taluk', 'District', 'State', 'Delivery Status'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-slate-400 font-semibold text-xs uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-white/5">
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-5 py-3.5">
                        <div className="h-4 bg-white/5 rounded animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : tableData.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-16 text-slate-500">No data found</td></tr>
              ) : (
                tableData.map((row, i) => (
                  <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-indigo-400 font-semibold">{row.pincode}</td>
                    <td className="px-5 py-3.5 text-white">{row.officeName}</td>
                    <td className="px-5 py-3.5 text-slate-300">{row.taluk}</td>
                    <td className="px-5 py-3.5 text-slate-300">{row.districtName}</td>
                    <td className="px-5 py-3.5 text-slate-300">{row.stateName}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        row.deliveryStatus === 'Delivery'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-rose-500/20 text-rose-400'
                      }`}>
                        {row.deliveryStatus}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-white/10">
            <span className="text-slate-400 text-sm">
              Page <span className="text-white font-medium">{page}</span> of <span className="text-white font-medium">{totalPages}</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              {/* Page numbers */}
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                      pageNum === page ? 'bg-indigo-600 text-white' : 'bg-white/5 hover:bg-white/10 text-slate-300'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
