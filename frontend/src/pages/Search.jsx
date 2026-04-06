import React, { useState, useRef, useEffect, useCallback } from 'react';
import { searchSuggestions, getPincodeDetails } from '../services/api';

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export default function Search() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [pincodeQuery, setPincodeQuery] = useState('');
  const [pincodeResult, setPincodeResult] = useState(null);
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeError, setPincodeError] = useState('');
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);

  const debouncedQuery = useDebounce(query, 300);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  // Fetch suggestions
  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setSuggestions([]);
      return;
    }
    setSuggestionsLoading(true);
    searchSuggestions(debouncedQuery)
      .then(res => {
        setSuggestions(res || []);
        setShowSuggestions(true);
      })
      .catch(() => setSuggestions([]))
      .finally(() => setSuggestionsLoading(false));
  }, [debouncedQuery]);

  // Click outside to close
  useEffect(() => {
    const handler = (e) => {
      if (!suggestionsRef.current?.contains(e.target) && !inputRef.current?.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handlePincodeSearch = async () => {
    if (!pincodeQuery || !/^\d{6}$/.test(pincodeQuery.trim())) {
      setPincodeError('Please enter a valid 6-digit pincode');
      return;
    }
    setPincodeError('');
    setPincodeLoading(true);
    setPincodeResult(null);
    try {
      const res = await getPincodeDetails(pincodeQuery.trim());
      setPincodeResult(res);
    } catch (err) {
      if (err.response?.status === 404) {
        setPincodeError('No offices found for this pincode.');
      } else {
        setPincodeError('Something went wrong. Please try again.');
      }
    } finally {
      setPincodeLoading(false);
    }
  };

  const highlightMatch = (text, query) => {
    if (!query || !text) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part)
        ? <mark key={i} style={{ background: 'rgba(99,102,241,0.35)', color: '#818cf8', borderRadius: 3, padding: '0 2px' }}>{part}</mark>
        : part
    );
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 28,
          fontWeight: 700,
          marginBottom: 6,
          background: 'linear-gradient(135deg, #f1f5f9, #818cf8)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          Smart Search
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Find offices, districts, and pincodes with live suggestions
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Live Search */}
        <div>
          <div className="glass-card" style={{ padding: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'rgba(99,102,241,0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
              }}>◎</div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>Live Autocomplete</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Search by office, district, or pincode</p>
              </div>
            </div>

            <div style={{ position: 'relative' }}>
              <div style={{ position: 'relative' }}>
                <input
                  ref={inputRef}
                  type="text"
                  className="input-field"
                  placeholder="e.g. Andheri, Mumbai, 400001..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                  style={{ paddingLeft: 44, paddingRight: suggestionsLoading ? 44 : 16 }}
                />
                <span style={{
                  position: 'absolute',
                  left: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: 16,
                  opacity: 0.5,
                }}>🔍</span>
                {suggestionsLoading && (
                  <span style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)' }}>
                    <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                  </span>
                )}
              </div>

              {/* Suggestions Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div
                  ref={suggestionsRef}
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    right: 0,
                    background: 'rgba(13, 18, 38, 0.98)',
                    border: '1px solid rgba(99,102,241,0.3)',
                    borderRadius: 12,
                    boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
                    overflow: 'hidden',
                    zIndex: 50,
                    backdropFilter: 'blur(20px)',
                  }}
                >
                  {suggestions.map((item, i) => (
                    <div
                      key={i}
                      onClick={() => {
                        setQuery(item.office || item.pincode || '');
                        setShowSuggestions(false);
                        if (item.pincode) {
                          setPincodeQuery(item.pincode);
                        }
                      }}
                      style={{
                        padding: '12px 16px',
                        cursor: 'pointer',
                        borderBottom: i < suggestions.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                        transition: 'background 0.15s ease',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.08)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>
                          {highlightMatch(item.office, query)}
                        </p>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {[item.district, item.state].filter(Boolean).join(', ')}
                        </p>
                      </div>
                      {item.pincode && (
                        <span style={{
                          fontFamily: 'monospace',
                          fontSize: 13,
                          fontWeight: 600,
                          color: 'var(--accent-primary-light)',
                          background: 'rgba(99,102,241,0.12)',
                          padding: '4px 8px',
                          borderRadius: 6,
                        }}>
                          {highlightMatch(item.pincode, query)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tips */}
            <div style={{ marginTop: 20 }}>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>Try searching for:</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {['Mumbai', 'Bengaluru', 'Chennai', '110001', 'Pune', 'Ahmedabad'].map(tip => (
                  <button
                    key={tip}
                    onClick={() => setQuery(tip)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 99,
                      border: '1px solid rgba(99,102,241,0.2)',
                      background: 'rgba(99,102,241,0.06)',
                      color: 'var(--text-secondary)',
                      fontSize: 12,
                      cursor: 'pointer',
                      fontFamily: 'Inter, sans-serif',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.15)'; e.currentTarget.style.color = '#818cf8'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.06)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                  >
                    {tip}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Pincode Lookup */}
        <div>
          <div className="glass-card" style={{ padding: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'rgba(6,182,212,0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
              }}>📌</div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>Pincode Lookup</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Get all offices for a 6-digit PIN code</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              <input
                type="text"
                className="input-field"
                placeholder="Enter 6-digit pincode..."
                value={pincodeQuery}
                onChange={e => setPincodeQuery(e.target.value.replace(/\D/g, '').slice(0, 6))}
                onKeyDown={e => e.key === 'Enter' && handlePincodeSearch()}
                style={{ letterSpacing: '0.1em', fontFamily: 'monospace', fontSize: 16 }}
                maxLength={6}
              />
              <button
                className="btn btn-primary"
                onClick={handlePincodeSearch}
                disabled={pincodeLoading}
                style={{ flexShrink: 0 }}
              >
                {pincodeLoading ? <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : 'Look up'}
              </button>
            </div>

            {pincodeError && (
              <div style={{
                padding: '10px 14px',
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 10,
                color: 'var(--accent-danger)',
                fontSize: 13,
                marginBottom: 12,
              }}>
                ⚠️ {pincodeError}
              </div>
            )}

            {pincodeResult && pincodeResult.length > 0 && (
              <div style={{ animation: 'fadeInUp 0.3s ease' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>
                    📮 PIN {pincodeResult[0]?.pincode}
                  </span>
                  <span className="badge badge-cyan">{pincodeResult.length} office{pincodeResult.length > 1 ? 's' : ''}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 320, overflowY: 'auto', paddingRight: 4 }}>
                  {pincodeResult.map((office, i) => (
                    <div
                      key={i}
                      style={{
                        background: 'rgba(6,182,212,0.05)',
                        border: '1px solid rgba(6,182,212,0.15)',
                        borderRadius: 10,
                        padding: '14px 16px',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{office.office}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                        {office.district && (
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            🏛 {office.district}
                          </span>
                        )}
                        {office.state && (
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            📍 {office.state}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!pincodeResult && !pincodeError && (
              <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: 36, marginBottom: 10, opacity: 0.4 }}>📮</div>
                <p style={{ fontSize: 13 }}>Enter a 6-digit pincode to see all post offices</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
