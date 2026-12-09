
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

export default function AnalysisHistoryChart({ analyses = [] }) {
  const chartData = [...analyses]
    .reverse()
    .map((item, index) => ({
      name: new Date(item.createdAt).toLocaleDateString(),
      total: item.totalLogs,
      suspicious: item.suspiciousLogs,
      id: item._id || index
    }));

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
      <h3 className="mb-4 text-lg font-semibold text-white">
        Analysis History
      </h3>

      {chartData.length === 0 ? (
        <p className="py-16 text-center text-slate-400">
          No analysis history available.
        </p>
      ) : (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#334155"
              />

              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />

              <Tooltip />
              <Legend />

              <Bar
                dataKey="total"
                name="Total Logs"
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
              />

              <Bar
                dataKey="suspicious"
                name="Suspicious Logs"
                fill="#ef4444"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
