import React, { useEffect, useState, useCallback } from 'react';
import { getStates, getDistricts, getTaluks, getPincodes, getExportUrl } from '../services/api';

const PAGE_SIZES = [10, 20, 50];

export default function Explorer() {
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [taluks, setTaluks] = useState([]);

  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedTaluk, setSelectedTaluk] = useState('');

  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [loading, setLoading] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingTaluks, setLoadingTaluks] = useState(false);

  // Load states on mount
  useEffect(() => {
    getStates().then(setStates).catch(console.error);
  }, []);

  // Load districts when state changes
  useEffect(() => {
    setDistricts([]);
    setTaluks([]);
    setSelectedDistrict('');
    setSelectedTaluk('');
    if (!selectedState) return;
    setLoadingDistricts(true);
    getDistricts(selectedState)
      .then(setDistricts)
      .catch(console.error)
      .finally(() => setLoadingDistricts(false));
  }, [selectedState]);

  // Load taluks when district changes
  useEffect(() => {
    setTaluks([]);
    setSelectedTaluk('');
    if (!selectedState || !selectedDistrict) return;
    setLoadingTaluks(true);
    getTaluks(selectedState, selectedDistrict)
      .then(setTaluks)
      .catch(console.error)
      .finally(() => setLoadingTaluks(false));
  }, [selectedDistrict]);

  // Fetch pincodes
  const fetchPincodes = useCallback(() => {
    if (!selectedState) return;
    setLoading(true);
    const params = { page, limit };
    if (selectedState) params.state = selectedState;
    if (selectedDistrict) params.district = selectedDistrict;
    if (selectedTaluk) params.taluk = selectedTaluk;
    getPincodes(params)
      .then(res => {
        setData(res.data || []);
        setTotal(res.total || 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedState, selectedDistrict, selectedTaluk, page, limit]);

  useEffect(() => {
    fetchPincodes();
  }, [fetchPincodes]);

  const handleExport = () => {
    const url = getExportUrl(selectedState);
    window.open(url, '_blank');
  };

  const totalPages = Math.ceil(total / limit);

  const columns = ['pincode', 'officeName', 'districtName', 'stateName', 'deliveryStatus'];
  const columnLabels = {
    pincode: 'Pincode',
    officeName: 'Office Name',
    districtName: 'District',
    stateName: 'State',
    deliveryStatus: 'Status',
  };

  const getStatusBadge = (status) => {
    const s = (status || '').trim();
    if (s === 'Delivery') return <span className="badge badge-green">✓ Delivery</span>;
    if (s === 'Non-Delivery') return <span className="badge badge-orange">Non-Delivery</span>;
    return <span className="badge" style={{ background: 'rgba(148,163,184,0.1)', color: 'var(--text-muted)' }}>{s || '—'}</span>;
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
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
          Data Explorer
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Filter and browse pincode data by State, District, and Office
        </p>
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: 'var(--accent-primary-light)' }}>⬡</span> Filters
          </h3>
          <div style={{ display: 'flex', gap: 10 }}>
            <select
              className="input-field"
              style={{ width: 'auto', padding: '6px 36px 6px 12px', fontSize: 13 }}
              value={limit}
              onChange={e => { setLimit(Number(e.target.value)); setPage(1); }}
            >
              {PAGE_SIZES.map(s => <option key={s} value={s}>{s} per page</option>)}
            </select>
            <button
              className="btn btn-success btn-sm"
              onClick={handleExport}
              disabled={!selectedState}
              title={!selectedState ? 'Select a state first' : 'Export as CSV'}
            >
              ↓ Export CSV
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {/* State */}
          <div>
            <label className="label">State / UT</label>
            <select
              className="input-field"
              value={selectedState}
              onChange={e => { setSelectedState(e.target.value); setPage(1); }}
            >
              <option value="">All States</option>
              {states.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* District */}
          <div>
            <label className="label">
              District {loadingDistricts && <span className="spinner" style={{ width: 12, height: 12, borderWidth: 2, display: 'inline-block', verticalAlign: 'middle', marginLeft: 6 }} />}
            </label>
            <select
              className="input-field"
              value={selectedDistrict}
              onChange={e => { setSelectedDistrict(e.target.value); setPage(1); }}
              disabled={!selectedState || loadingDistricts}
            >
              <option value="">All Districts</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {/* Taluk */}
          <div>
            <label className="label">
              Office / Taluk {loadingTaluks && <span className="spinner" style={{ width: 12, height: 12, borderWidth: 2, display: 'inline-block', verticalAlign: 'middle', marginLeft: 6 }} />}
            </label>
            <select
              className="input-field"
              value={selectedTaluk}
              onChange={e => { setSelectedTaluk(e.target.value); setPage(1); }}
              disabled={!selectedDistrict || loadingTaluks}
            >
              <option value="">All Offices</option>
              {taluks.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {/* Table Header */}
        <div style={{
          padding: '16px 24px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>Results</span>
            {total > 0 && (
              <span className="badge badge-blue">
                {total.toLocaleString()} records
              </span>
            )}
          </div>
          {loading && <div className="spinner" />}
        </div>

        {/* Table */}
        {!selectedState ? (
          <div className="empty-state">
            <span style={{ fontSize: 48 }}>🗺️</span>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-secondary)' }}>Select a State to Begin</h3>
            <p style={{ fontSize: 13 }}>Choose a state from the filter above to load pincode data</p>
          </div>
        ) : loading && data.length === 0 ? (
          <div className="empty-state">
            <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
            <p style={{ color: 'var(--text-secondary)' }}>Loading records...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="empty-state">
            <span style={{ fontSize: 48 }}>🔍</span>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-secondary)' }}>No Records Found</h3>
            <p style={{ fontSize: 13 }}>Try adjusting your filters</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 40, textAlign: 'center' }}>#</th>
                  {columns.map(col => (
                    <th key={col}>{columnLabels[col]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row, i) => (
                  <tr key={i} className="fade-in-up" style={{ animationDelay: `${i * 20}ms` }}>
                    <td style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
                      {(page - 1) * limit + i + 1}
                    </td>
                    {columns.map(col => (
                      <td key={col}>
                        {col === 'deliveryStatus'
                          ? getStatusBadge(row[col])
                          : col === 'pincode'
                            ? <span style={{ fontFamily: 'monospace', color: 'var(--accent-primary-light)', fontWeight: 600 }}>{row[col] || '—'}</span>
                            : <span>{row[col] || '—'}</span>
                        }
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Showing {((page - 1) * limit) + 1}–{Math.min(page * limit, total)} of {total.toLocaleString()}
            </p>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                ← Prev
              </button>
              <div style={{ display: 'flex', gap: 4 }}>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = page <= 3
                    ? i + 1
                    : page >= totalPages - 2
                      ? totalPages - 4 + i
                      : page - 2 + i;
                  if (pageNum < 1 || pageNum > totalPages) return null;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        border: pageNum === page ? '1px solid rgba(99,102,241,0.5)' : '1px solid var(--border-color)',
                        background: pageNum === page ? 'rgba(99,102,241,0.15)' : 'transparent',
                        color: pageNum === page ? 'var(--accent-primary-light)' : 'var(--text-secondary)',
                        fontSize: 13,
                        cursor: 'pointer',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
