import { useEffect, useState } from 'react';
import { api } from '../api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Package, Map, Truck, Building2 } from 'lucide-react';

const COLORS = ['#6366f1', '#f59e0b'];

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="glass-card p-6 flex items-center gap-5 hover:border-indigo-500/40 transition-all duration-300">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      <div>
        <p className="text-slate-400 text-sm font-medium">{label}</p>
        <p className="text-3xl font-bold text-white mt-0.5">
          {value !== null ? value.toLocaleString() : <span className="animate-pulse text-slate-600">...</span>}
        </p>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-sm">
        <p className="text-slate-300 font-medium">{label}</p>
        <p className="text-indigo-400 font-bold">{payload[0].value?.toLocaleString()} offices</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [stateDist, setStateDist] = useState([]);
  const [deliveryDist, setDeliveryDist] = useState(null);

  useEffect(() => {
    api.getStats().then(setStats).catch(console.error);
    api.getStateDistribution().then(setStateDist).catch(console.error);
    api.getDeliveryDistribution().then(setDeliveryDist).catch(console.error);
  }, []);

  const pieData = deliveryDist
    ? [
        { name: 'Delivery', value: deliveryDist.delivery },
        { name: 'Non-Delivery', value: deliveryDist.nonDelivery },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-1">Overview of India's postal network</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard icon={Package} label="Total Pincodes" value={stats?.totalPincodes ?? null} color="bg-indigo-600" />
        <StatCard icon={Map} label="Total States" value={stats?.totalStates ?? null} color="bg-violet-600" />
        <StatCard icon={Truck} label="Delivery Offices" value={stats?.deliveryOffices ?? null} color="bg-emerald-600" />
        <StatCard icon={Building2} label="Non-Delivery" value={stats?.nonDeliveryOffices ?? null} color="bg-amber-600" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart */}
        <div className="glass-card p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-white mb-6">Top 15 States by Offices</h2>
          {stateDist.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={stateDist} margin={{ top: 0, right: 0, left: -10, bottom: 60 }}>
                <XAxis
                  dataKey="state"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  angle={-45}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.1)' }} />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-80 flex items-center justify-center text-slate-500">Loading chart...</div>
          )}
        </div>

        {/* Pie Chart */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-6">Delivery Status</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="45%"
                  outerRadius={100}
                  innerRadius={55}
                  dataKey="value"
                  paddingAngle={4}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => v.toLocaleString()} />
                <Legend
                  formatter={(value) => <span className="text-slate-300 text-sm">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-80 flex items-center justify-center text-slate-500">Loading chart...</div>
          )}
        </div>
      </div>
    </div>
  );
}
