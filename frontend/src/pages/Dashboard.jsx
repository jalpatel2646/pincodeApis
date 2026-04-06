import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, Sector
} from 'recharts';
import StatCard from '../components/StatCard';
import { getStats, getStateDistribution, getDeliveryDistribution } from '../services/api';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(13, 18, 38, 0.95)',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        borderRadius: 10,
        padding: '10px 14px',
        fontSize: 13,
      }}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</p>
        <p style={{ color: '#818cf8', fontWeight: 600 }}>
          {payload[0].value?.toLocaleString()} offices
        </p>
      </div>
    );
  }
  return null;
};

const COLORS = ['#6366f1', '#06b6d4', '#a855f7', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6'];

const CustomPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.03) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [distData, setDistData] = useState([]);
  const [deliveryData, setDeliveryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([getStats(), getStateDistribution(), getDeliveryDistribution()])
      .then(([s, dist, delivery]) => {
        setStats(s);
        setDistData(dist.slice(0, 12));
        setDeliveryData(delivery);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to load dashboard. Is the backend running?');
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
      <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }}></div>
      <p style={{ color: 'var(--text-secondary)' }}>Loading dashboard data...</p>
    </div>
  );

  if (error) return (
    <div style={{ textAlign: 'center', padding: '60px 24px' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
      <h3 style={{ color: 'var(--accent-danger)', marginBottom: 8 }}>{error}</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Make sure the Express server is running on port 3000</p>
    </div>
  );

  const pieData = deliveryData ? [
    { name: 'Delivery', value: deliveryData.delivery },
    { name: 'Non-Delivery', value: deliveryData.nonDelivery },
  ] : [];

  return (
    <div>
      {/* Hero */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <span className="badge badge-blue">Live Data</span>
          <span className="badge badge-cyan">MongoDB Atlas</span>
        </div>
        <h1 style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 32,
          fontWeight: 700,
          marginBottom: 8,
          background: 'linear-gradient(135deg, #f1f5f9, #818cf8)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          Pincode Intelligence Dashboard
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
          Real-time insights into India's postal network — {stats?.totalPincodes?.toLocaleString()} pincodes across {stats?.totalStates} states
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 20,
        marginBottom: 32,
      }}>
        <StatCard
          label="Total Pincodes"
          value={stats?.totalPincodes || 0}
          icon="📮"
          color="indigo"
          subtitle="Unique PIN codes in database"
          delay={0}
        />
        <StatCard
          label="States & UTs"
          value={stats?.totalStates || 0}
          icon="🗺️"
          color="cyan"
          subtitle="Across all territories"
          delay={100}
        />
        <StatCard
          label="Delivery Offices"
          value={stats?.deliveryOffices || 0}
          icon="✅"
          color="green"
          subtitle="Active delivery points"
          delay={200}
        />
        <StatCard
          label="Non-Delivery"
          value={stats?.nonDeliveryOffices || 0}
          icon="📦"
          color="amber"
          subtitle="Administrative offices"
          delay={300}
        />
      </div>

      {/* Charts Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: 24,
        marginBottom: 32,
      }}>
        {/* Bar Chart */}
        <div className="glass-card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
                Top States by Postal Offices
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Distribution of postal offices across states</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={distData} margin={{ top: 5, right: 10, left: -10, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis
                dataKey="state"
                tick={{ fill: '#64748b', fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={70}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {distData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} opacity={0.9} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="glass-card" style={{ padding: 28 }}>
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
              Delivery Status
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Office type breakdown</p>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={4}
                dataKey="value"
                labelLine={false}
                label={CustomPieLabel}
              >
                {pieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? '#6366f1' : '#f59e0b'} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v) => v.toLocaleString()}
                contentStyle={{
                  background: 'rgba(13, 18, 38, 0.95)',
                  border: '1px solid rgba(99,102,241,0.3)',
                  borderRadius: 10,
                  fontSize: 13,
                }}
              />
              <Legend
                iconType="circle"
                iconSize={10}
                formatter={(value) => (
                  <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Delivery stats summary */}
          {deliveryData && (
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Delivery Offices', val: deliveryData.delivery, color: '#6366f1' },
                { label: 'Non-Delivery', val: deliveryData.nonDelivery, color: '#f59e0b' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.color }} />
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{item.label}</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: item.color }}>
                    {item.val?.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick info card */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <span style={{ fontSize: 20 }}>💡</span>
          <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 16, fontWeight: 600 }}>
            Quick Navigation
          </h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          {[
            { icon: '⬡', title: 'Data Explorer', desc: 'Browse pincodes by State → District → Taluk with filters and export' },
            { icon: '◎', title: 'Smart Search', desc: 'Search offices, pincodes, and districts with live autocomplete' },
          ].map(item => (
            <div key={item.title} style={{
              background: 'rgba(99, 102, 241, 0.05)',
              border: '1px solid rgba(99, 102, 241, 0.15)',
              borderRadius: 12,
              padding: '16px 18px',
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start',
            }}>
              <span style={{ fontSize: 20, flexShrink: 0 }}>{item.icon}</span>
              <div>
                <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{item.title}</p>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
