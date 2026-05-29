import React from "react";
import { useStudioStore } from "../store";
import { Plus, Trash2 } from "lucide-react";

interface CompetitorBoardProps {
  onOpenToolDialog: () => void;
  onOpenCompDialog: () => void;
  onOpenFinDialog: () => void;
}

export function CompetitorBoard({
  onOpenToolDialog,
  onOpenCompDialog,
  onOpenFinDialog
}: CompetitorBoardProps) {
  const store = useStudioStore();

  const totalToolCosts = store.productionTools.reduce((sum, item) => sum + item.monthlyCost, 0);

  return (
    <div className="space-y-6" id="kmu-competitors-costings">
      
      {/* 2-Column Expenditure and Subscriptions Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Row Left: Production suite Cost Matrix */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display font-semibold text-slate-800 text-sm tracking-wide uppercase">
                Active Production Software Subscriptions Cost Matrix
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Maintain tracking logs mapping expenditures from Canva, Adobe, and AI text servers.
              </p>
            </div>
            <button
              onClick={onOpenToolDialog}
              className="text-xs px-3 py-1.5 h-8 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800 transition flex items-center space-x-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record software</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-mono text-[10px] text-slate-500 uppercase">
                  <th className="p-3">Software / Service Tool</th>
                  <th className="p-3">Core Purpose</th>
                  <th className="p-3">Monthly Cost</th>
                  <th className="p-3 text-right">Settings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {store.productionTools.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-semibold text-slate-800">{item.name}</td>
                    <td className="p-3 text-slate-600">{item.purpose}</td>
                    <td className="p-3 font-mono text-slate-700 font-medium">${item.monthlyCost.toFixed(2)} / mo</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => store.deleteTool(item.id)}
                        className="text-rose-500 hover:text-rose-700 p-1 rounded-md transition cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-2 flex justify-between items-center text-xs font-mono border-t border-slate-100">
            <span className="text-slate-500 font-bold uppercase">Aggregated monthly overhead:</span>
            <span className="text-sm font-bold text-slate-900">${totalToolCosts.toFixed(2)} USD</span>
          </div>
        </div>

        {/* Row Right: Financial Statements Revenue Log */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display font-semibold text-slate-800 text-sm tracking-wide uppercase">
                Revenue Logs
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">Monthly Statements Ledger</span>
            </div>
            <button
              onClick={onOpenFinDialog}
              className="text-xs px-2.5 py-1.5 bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-700 rounded-lg transition font-semibold flex items-center space-x-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record ledger</span>
            </button>
          </div>

          <div className="space-y-3">
            {store.financials.map(fin => {
              const profit = fin.revenue - fin.expenses;
              return (
                <div key={fin.id} className="p-3 rounded-lg border border-slate-150 bg-slate-50/50 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">{fin.month}</span>
                    <div className="flex items-center space-x-2 text-xs text-slate-600 mt-1">
                      <span>Rev: ${fin.revenue}</span>
                      <span className="text-slate-300">|</span>
                      <span>Exp: ${fin.expenses}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] uppercase font-mono block text-slate-400 font-bold">Net Return</span>
                    <span className={`text-xs font-bold font-mono ${profit >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                      ${profit >= 0 ? "+" : ""}{profit}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Competitors Intel Row */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-display font-semibold text-slate-800 text-sm tracking-wide uppercase">
              Rival Channels Competitive Strategy Matrix
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Leverage the KMU Blueprint guidelines Advantage to solve weaknesses found in competitive channels.
            </p>
          </div>
          <button
            onClick={onOpenCompDialog}
            className="text-xs px-3.5 py-2 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 transition flex items-center space-x-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record competitor intel</span>
          </button>
        </div>

        <div className="space-y-4">
          {store.competitors.map(comp => (
            <div key={comp.id} className="p-4 rounded-xl border border-slate-200 bg-white grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Rival Platform</span>
                <h4 className="text-sm font-semibold text-slate-800 mt-0.5">{comp.channelName}</h4>
              </div>
              <div>
                <span className="text-[9px] font-bold text-rose-500 uppercase font-mono tracking-wider">Strengths</span>
                <ul className="list-disc pl-3 text-xs text-slate-600 space-y-0.5 mt-1">
                  {comp.strengths.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
              <div>
                <span className="text-[9px] font-bold text-amber-500 uppercase font-mono tracking-wider">Weaknesses</span>
                <ul className="list-disc pl-3 text-xs text-slate-600 space-y-0.5 mt-1">
                  {comp.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              </div>
              <div className="bg-blue-50/50 p-2.5 rounded-lg border border-blue-100">
                <span className="text-[9px] font-bold text-blue-600 uppercase font-mono tracking-wider">KMU Blueprint Advantage</span>
                <p className="text-xs text-slate-700 leading-relaxed mt-1 font-medium">{comp.kmuAdvantage}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
