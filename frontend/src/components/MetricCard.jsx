export default function MetricCard({ title, value, icon }) {
  return (
    <div className="card-premium p-5 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
      <div className="p-2 bg-slate-50 rounded-xl">
        {icon}
      </div>
    </div>
  );
}
