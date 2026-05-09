type SystemOption = {
  id: "uber" | "netflix";
  name: string;
  description: string;
  accent: string;
};

type Props = {
  options: SystemOption[];
  selectedSystem: "uber" | "netflix";
  onSelect: (system: "uber" | "netflix") => void;
};

export default function SystemSelector({ options, selectedSystem, onSelect }: Props) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {options.map((option) => {
        const isSelected = option.id === selectedSystem;

        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onSelect(option.id)}
            className={`group relative rounded-2xl p-6 transition duration-300 animate-slide-in ${
              isSelected
                ? "bg-gradient-to-br from-blue-500/30 to-purple-500/30 border border-blue-400/50 shadow-lg shadow-blue-500/20"
                : "bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 hover:border-blue-400/30 hover:from-blue-900/20 hover:to-purple-900/20"
            }`}
          >
            <div className="relative z-10">
              <div className="mb-4 flex items-center justify-between">
                <span
                  className="rounded-lg px-3 py-1 text-xs font-bold uppercase tracking-widest text-white/90"
                  style={{ 
                    backgroundColor: option.accent,
                    boxShadow: `0 0 20px ${option.accent}40`
                  }}
                >
                  {option.name}
                </span>
                {isSelected && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-300">
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                    Activo
                  </span>
                )}
              </div>
              <h3 className="mb-2 text-xl font-bold text-slate-100">{option.name}</h3>
              <p className="text-sm leading-6 text-slate-400 group-hover:text-slate-300">{option.description}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
