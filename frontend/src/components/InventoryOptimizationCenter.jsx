import React from 'react';
import { PackageSearch, AlertCircle, ArrowRight, TrendingDown, TrendingUp, CheckCircle, XCircle } from 'lucide-react';

const StatusBadge = ({ status }) => {
  switch (status) {
    case 'FEASIBLE': return <span className="text-green-400 bg-green-900/30 px-2 py-1 rounded border border-green-500/30 text-xs">FEASIBLE CANDIDATE</span>;
    case 'INFEASIBLE': return <span className="text-red-400 bg-red-900/30 px-2 py-1 rounded border border-red-500/30 text-xs">INFEASIBLE</span>;
    default: return <span className="text-yellow-400 bg-yellow-900/30 px-2 py-1 rounded border border-yellow-500/30 text-xs">{status}</span>;
  }
};

const InventoryOptimizationCenter = ({ analysis }) => {
  if (!analysis) return null;

  return (
    <div className="mt-8 border border-gray-700 bg-gray-800/50 rounded-xl overflow-hidden shadow-2xl">
      <div className="bg-gray-900 p-6 border-b border-gray-700 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <PackageSearch className="h-6 w-6 text-purple-400" />
            INVENTORY OPTIMIZATION & REBALANCING
          </h2>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-900/40 text-blue-400 border border-blue-500/30">LIVE DISRUPTION</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-900/40 text-purple-400 border border-purple-500/30">SYNTHETIC ENTERPRISE CONTEXT</span>
          </div>
        </div>
        <div className="text-right">
           <div className="text-xs text-gray-500 mb-1">AGENT 4 ALIGNMENT</div>
           {analysis.agent4_alignment === 'SUPPORTS_RECOMMENDATION' && (
             <div className="text-green-400 font-bold bg-green-900/20 px-3 py-1 rounded flex items-center gap-1 justify-end">
               <CheckCircle className="h-4 w-4"/> SUPPORTS RECOMMENDATION
             </div>
           )}
           {analysis.agent4_alignment === 'CONFLICTS_WITH_RECOMMENDATION' && (
             <div className="text-red-400 font-bold bg-red-900/20 px-3 py-1 rounded flex items-center gap-1 justify-end">
               <XCircle className="h-4 w-4"/> CONFLICTS WITH RECOMMENDATION
             </div>
           )}
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-2 gap-6 mb-8">
          {/* Destination Current State */}
          <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Destination Context</h3>
            <div className="text-sm text-gray-300 space-y-2">
              <p>Facility: <span className="text-white font-medium">{analysis.destination_facility_id}</span></p>
              <p>Product: <span className="text-white font-medium">{analysis.product_id}</span></p>
              <p>CURRENT COVERAGE: <span className="text-red-400 font-bold">{analysis.coverage_days?.toFixed(1)} days</span> (Risk: {analysis.inventory_risk})</p>
              <div className="bg-gray-800/80 p-2 rounded border border-gray-700 my-2">
                <p className="text-xs text-gray-400 uppercase">Configured Target Coverage</p>
                <p className="text-white font-medium">{analysis.coverage_gap ? (analysis.coverage_days + analysis.coverage_gap).toFixed(1) : 0} days <span className="text-gray-500 text-[10px] ml-1">(Synthetic Policy)</span></p>
              </div>
              <p>REMAINING COVERAGE GAP: <span className="text-orange-400 font-bold">{analysis.coverage_gap?.toFixed(1)} days</span></p>
              <p>Human Priority: <span className="text-blue-400 font-bold">{analysis.human_priority}</span></p>
            </div>
          </div>
          
          {/* Transfer Plan Summary */}
          {analysis.recommended_transfer_plan ? (
            <div className="bg-green-900/10 p-4 rounded-lg border border-green-500/20">
              <h3 className="text-sm font-semibold text-green-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" /> Best Computed Transfer Plan
              </h3>
              <div className="text-sm text-gray-300 space-y-2">
                <p>Transfer Status: <span className="text-white font-bold">{analysis.recommended_transfer_plan.status}</span></p>
                <p>Recovery Status: <StatusBadge status={analysis.recommended_transfer_plan.feasibility} /></p>
                <div className="mt-4 flex items-center justify-between text-xs bg-gray-900/50 p-3 rounded">
                  <div className="text-center">
                    <div className="text-gray-500 mb-1">Source</div>
                    <div className="font-medium">{analysis.recommended_transfer_plan.transfers[0]?.source_facility_id}</div>
                  </div>
                  <div className="text-center px-4">
                    <ArrowRight className="h-5 w-5 text-purple-400 mx-auto mb-1" />
                    <div className="text-purple-400 font-bold">{analysis.recommended_transfer_plan.total_quantity} units</div>
                    <div className="text-[10px] text-gray-500 mt-1">{analysis.recommended_transfer_plan.transfers[0]?.transfer_time_hours}h Transit</div>
                  </div>
                  <div className="text-center">
                    <div className="text-gray-500 mb-1">Destination</div>
                    <div className="font-medium">{analysis.recommended_transfer_plan.destination_facility_id}</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-red-900/10 p-4 rounded-lg border border-red-500/20 flex flex-col justify-center items-center text-center">
              <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
              <h3 className="text-red-400 font-bold">NO FEASIBLE SOURCE</h3>
              <p className="text-xs text-red-300 mt-1">Cannot safely execute inventory transfer.</p>
            </div>
          )}
        </div>

        {/* Candidate Sources */}
        <h3 className="text-md font-bold text-white mb-4 border-b border-gray-700 pb-2">Candidate Evaluation Matrix</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-gray-900 text-gray-400 text-xs uppercase tracking-wider">
                <th className="p-3 font-semibold">Source</th>
                <th className="p-3 font-semibold">Usable</th>
                <th className="p-3 font-semibold text-blue-300">Surplus</th>
                <th className="p-3 font-semibold">Target Post-Trx Cov.</th>
                <th className="p-3 font-semibold">Batch Status</th>
                <th className="p-3 font-semibold">Cold Chain</th>
                <th className="p-3 font-semibold">Score</th>
                <th className="p-3 font-semibold">Decision</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-300">
              {analysis.candidate_sources?.map((opt, idx) => (
                <tr key={idx} className={`border-b border-gray-800 ${opt.feasibility === 'INFEASIBLE' ? 'opacity-60' : 'hover:bg-gray-800'}`}>
                  <td className="p-3 font-medium text-white">
                    {opt.source_name}
                    {opt.rejection_reasons?.length > 0 && (
                      <div className="text-[10px] text-red-400 mt-1 uppercase flex items-center gap-1">
                        <XCircle className="h-3 w-3" /> {opt.rejection_reasons[0]}
                      </div>
                    )}
                  </td>
                  <td className="p-3">{opt.usable_inventory}</td>
                  <td className={`p-3 font-bold ${opt.transferable_surplus <= 0 ? 'text-red-400' : 'text-blue-400'}`}>
                    {opt.transferable_surplus}
                  </td>
                  <td className="p-3">
                    {opt.feasibility === 'FEASIBLE' ? (
                      <span className="flex items-center gap-1 text-green-400">
                        <TrendingUp className="h-3 w-3"/> {opt.destination_coverage_after?.toFixed(1)}d
                      </span>
                    ) : (
                      <span className="text-gray-600">-</span>
                    )}
                  </td>
                  <td className={`p-3 ${opt.expiry_status !== 'VALID' ? 'text-red-400' : 'text-green-400'}`}>{opt.expiry_status}</td>
                  <td className={`p-3 ${opt.cold_chain_status !== 'SUPPORTED' ? 'text-red-400' : 'text-green-400'}`}>{opt.cold_chain_status}</td>
                  <td className="p-3">{opt.optimization_score > 0 ? opt.optimization_score : '-'}</td>
                  <td className="p-3"><StatusBadge status={opt.feasibility} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!analysis.candidate_sources || analysis.candidate_sources.length === 0) && (
             <div className="text-center p-6 text-gray-500">
               No alternative inventory locations found in the synthetic network.
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryOptimizationCenter;
