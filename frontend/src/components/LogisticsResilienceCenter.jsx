import React from 'react';
import { Truck, Ship, Plane, AlertTriangle, ShieldCheck, CheckCircle, XCircle, Info } from 'lucide-react';

const ModeIcon = ({ mode }) => {
  switch (mode) {
    case 'ROAD': return <Truck className="h-5 w-5 text-gray-400" />;
    case 'SEA': return <Ship className="h-5 w-5 text-gray-400" />;
    case 'AIR': return <Plane className="h-5 w-5 text-gray-400" />;
    default: return <Truck className="h-5 w-5 text-gray-400" />;
  }
};

const FeasibilityBadge = ({ status }) => {
  if (status === 'FEASIBLE') return <span className="px-2 py-1 bg-green-900/30 text-green-400 text-xs rounded border border-green-500/30">FEASIBLE</span>;
  if (status === 'INFEASIBLE') return <span className="px-2 py-1 bg-red-900/30 text-red-400 text-xs rounded border border-red-500/30">INFEASIBLE</span>;
  return <span className="px-2 py-1 bg-yellow-900/30 text-yellow-400 text-xs rounded border border-yellow-500/30">{status}</span>;
};

const LogisticsResilienceCenter = ({ analysis }) => {
  if (!analysis) return null;

  return (
    <div className="mt-8 border border-gray-700 bg-gray-800/50 rounded-xl overflow-hidden shadow-2xl">
      <div className="bg-gray-900 p-6 border-b border-gray-700 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Truck className="h-6 w-6 text-blue-400" />
            LOGISTICS RESILIENCE CENTER
          </h2>
          <p className="text-sm text-gray-400 mt-1">Agent 5 Specialist Intelligence</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-500 mb-1">AGENT 4 ALIGNMENT</div>
          {analysis.agent4_alignment === 'SUPPORTS_RECOMMENDATION' && (
            <div className="flex items-center gap-1 text-green-400 font-bold bg-green-900/20 px-3 py-1 rounded">
              <ShieldCheck className="h-4 w-4" /> SUPPORTS RECOMMENDATION
            </div>
          )}
          {analysis.agent4_alignment === 'CONFLICTS_WITH_RECOMMENDATION' && (
            <div className="flex items-center gap-1 text-red-400 font-bold bg-red-900/20 px-3 py-1 rounded">
              <AlertTriangle className="h-4 w-4" /> CONFLICTS WITH RECOMMENDATION
            </div>
          )}
          {analysis.agent4_alignment === 'NOT_APPLICABLE' && (
            <div className="text-gray-400 font-bold">NOT APPLICABLE</div>
          )}
        </div>
      </div>

      <div className="p-6">
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
            <h3 className="text-sm font-semibold text-gray-300 mb-2">Shipment Context</h3>
            <p className="text-xs text-gray-400 mb-1">ID: <span className="text-white">{analysis.shipment_id || 'Unknown'}</span></p>
            <p className="text-xs text-gray-400 mb-1">Current Mode: <span className="text-white">{analysis.current_logistics?.mode || 'Unknown'}</span></p>
            <p className="text-xs text-gray-400">Status: <span className="text-yellow-400">{analysis.current_logistics?.status || 'Unknown'}</span></p>
          </div>
          
          <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 relative overflow-hidden">
             <div className="absolute -right-4 -bottom-4 opacity-10">
               <Truck className="w-32 h-32" />
             </div>
             <h3 className="text-sm font-semibold text-gray-300 mb-2">Data Provenance</h3>
             <p className="text-xs text-gray-400 mb-1 flex items-center gap-1"><CheckCircle className="h-3 w-3 text-green-500"/> Transport Capacity: SYNTHETIC</p>
             <p className="text-xs text-gray-400 mb-1 flex items-center gap-1"><CheckCircle className="h-3 w-3 text-green-500"/> Disruption Coordinates: LIVE</p>
             <p className="text-xs text-gray-400 flex items-center gap-1"><Info className="h-3 w-3 text-blue-400"/> Mode Config: {analysis.configuration_version}</p>
          </div>
        </div>

        <h3 className="text-md font-bold text-white mb-4 border-b border-gray-700 pb-2">Evaluated Transport Options</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-gray-900 text-gray-400 text-xs uppercase tracking-wider">
                <th className="p-3 font-semibold w-1/3">Mode</th>
                <th className="p-3 font-semibold">Time</th>
                <th className="p-3 font-semibold">Capacity</th>
                <th className="p-3 font-semibold">Cold Chain</th>
                <th className="p-3 font-semibold">Risk</th>
                <th className="p-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-300">
              {analysis.transport_options?.map((opt) => (
                <tr key={opt.option_id} className={`border-b border-gray-800 ${opt.feasibility === 'INFEASIBLE' ? 'opacity-60' : 'hover:bg-gray-800'}`}>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <ModeIcon mode={opt.mode} />
                      <span className="font-medium text-white">{opt.mode}</span>
                    </div>
                    {opt.reasons?.length > 0 && (
                      <div className="text-[10px] text-red-400 mt-1 uppercase flex items-center gap-1">
                        <XCircle className="h-3 w-3" /> {opt.reasons[0]}
                      </div>
                    )}
                  </td>
                  <td className="p-3">{opt.transit_time_hours}h</td>
                  <td className={`p-3 ${opt.capacity_status === 'INSUFFICIENT' ? 'text-red-400' : 'text-green-400'}`}>{opt.capacity_status}</td>
                  <td className={`p-3 ${opt.cold_chain_status === 'INCOMPATIBLE' ? 'text-red-400' : 'text-green-400'}`}>{opt.cold_chain_status}</td>
                  <td className={`p-3 ${opt.logistics_risk === 'HIGH' ? 'text-orange-400' : ''}`}>{opt.logistics_risk}</td>
                  <td className="p-3"><FeasibilityBadge status={opt.feasibility} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!analysis.transport_options || analysis.transport_options.length === 0) && (
             <div className="text-center p-6 text-gray-500">
               No alternative transport options configured for this route.
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LogisticsResilienceCenter;
