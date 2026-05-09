type Props = {
  title: string;
  value: string;
  hint: string;
};

export default function MetricCard({ title, value, hint }: Props) {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-900/40 to-purple-900/40 border border-blue-500/20 p-6 transition hover:border-blue-400/40 hover:shadow-lg hover:shadow-blue-500/20 animate-slide-in">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 transition" />
      <div className="relative z-10">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-300/70 group-hover:text-blue-300">{title}</p>
        <p className="mt-4 text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
          {value}
        </p>
        <p className="mt-3 text-sm text-slate-400 group-hover:text-slate-300">{hint}</p>
      </div>
    </div>
  );
}
