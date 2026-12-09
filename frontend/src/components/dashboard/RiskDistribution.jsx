
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const COLORS = {
  low: '#22c55e',
  medium: '#eab308',
  high: '#f97316',
  critical: '#ef4444'
};

export default function RiskDistribution({ results = [] }) {
  const levels = ['low', 'medium', 'high', 'critical'];

  const chartData = levels.map(level => ({
    name: level.charAt(0).toUpperCase() + level.slice(1),
    value: results.filter(
      item => item.riskLevel === level
    ).length,
    level
  }));

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
      <h3 className="mb-4 text-lg font-semibold text-white">
        Security Risk Distribution
      </h3>

      {results.length === 0 ? (
        <p className="py-16 text-center text-slate-400">
          No analysis data available.
        </p>
      ) : (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                outerRadius={90}
                label
              >
                {chartData.map(item => (
                  <Cell
                    key={item.level}
                    fill={COLORS[item.level]}
                  />
                ))}
              </Pie>

              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />

              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
