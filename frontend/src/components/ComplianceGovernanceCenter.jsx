import React from 'react';
import { ShieldCheck, ShieldAlert, FileSearch, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

const ComplianceBadge = ({ result }) => {
  switch (result) {
    case 'PASS': return <span className="text-green-400 bg-green-900/30 px-2 py-1 rounded border border-green-500/30 text-xs flex items-center gap-1"><CheckCircle className="h-3 w-3"/> PASS</span>;
    case 'FAIL': return <span className="text-red-400 bg-red-900/30 px-2 py-1 rounded border border-red-500/30 text-xs flex items-center gap-1"><XCircle className="h-3 w-3"/> FAIL</span>;
    case 'REVIEW_REQUIRED': return <span className="text-yellow-400 bg-yellow-900/30 px-2 py-1 rounded border border-yellow-500/30 text-xs flex items-center gap-1"><AlertTriangle className="h-3 w-3"/> REVIEW REQUIRED</span>;
    case 'NOT_APPLICABLE': return <span className="text-gray-400 bg-gray-900/30 px-2 py-1 rounded border border-gray-500/30 text-xs">N/A</span>;
    default: return <span className="text-gray-400">{result}</span>;
  }
};

const ComplianceGovernanceCenter = ({ analysis }) => {
  if (!analysis) return null;

  return (
    <div className="mt-8 border border-gray-700 bg-gray-800/50 rounded-xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="bg-gray-900 p-6 border-b border-gray-700 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-blue-400" />
            COMPLIANCE & GOVERNANCE
          </h2>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-900/40 text-blue-400 border border-blue-500/30">LIVE DISRUPTION</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-900/40 text-purple-400 border border-purple-500/30">SYNTHETIC ENTERPRISE CONTEXT</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-900/40 text-indigo-400 border border-indigo-500/30">CONFIGURED POLICY</span>
          </div>
        </div>
        
        {/* Overall Status Box */}
        <div className={`p-4 rounded-lg border text-right ${
          analysis.overall_result === 'PASS' ? 'bg-green-900/20 border-green-500/30' :
          analysis.overall_result === 'FAIL' ? 'bg-red-900/20 border-red-500/30' :
          'bg-yellow-900/20 border-yellow-500/30'
        }`}>
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Overall Result</div>
          <div className="text-2xl font-bold flex items-center justify-end gap-2">
            {analysis.overall_result === 'PASS' && <span className="text-green-400">PASS</span>}
            {analysis.overall_result === 'FAIL' && <span className="text-red-400">FAIL</span>}
            {analysis.overall_result === 'REVIEW_REQUIRED' && <span className="text-yellow-400">REVIEW REQUIRED</span>}
          </div>
          <div className="text-[10px] text-gray-500 mt-1 max-w-[200px] leading-tight">
            Passed configured enterprise governance checks. External regulatory verification may still be required.
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Blocking Issues or Review Required UI */}
        {analysis.overall_result === 'FAIL' && (
          <div className="mb-6 bg-red-900/20 border border-red-500/30 rounded-lg p-4">
             <h3 className="text-red-400 font-bold flex items-center gap-2 mb-2"><ShieldAlert className="h-5 w-5"/> COMPLIANCE BLOCK</h3>
             {analysis.blocking_issues?.map((block, idx) => (
                <div key={idx} className="mt-2 text-sm text-gray-300">
                  <span className="font-semibold text-white">Reason:</span> {block.rule_name} <br/>
                  <span className="font-semibold text-white">Evidence:</span> {block.evidence}
                </div>
             ))}
          </div>
        )}

        {analysis.overall_result === 'REVIEW_REQUIRED' && (
          <div className="mb-6 bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
             <h3 className="text-yellow-400 font-bold flex items-center gap-2 mb-2"><FileSearch className="h-5 w-5"/> REVIEW REQUIRED</h3>
             {analysis.review_required_items?.map((item, idx) => (
                <div key={idx} className="mt-2 text-sm text-gray-300">
                  <span className="font-semibold text-white">Missing Evidence:</span> {item.rule_name} <br/>
                  <span className="font-semibold text-white">Details:</span> {item.evidence}
                </div>
             ))}
          </div>
        )}

        <h3 className="text-md font-bold text-white mb-4 border-b border-gray-700 pb-2">Rule Evaluation Matrix</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-gray-900 text-gray-400 text-xs uppercase tracking-wider">
                <th className="p-3 font-semibold">Rule Domain</th>
                <th className="p-3 font-semibold">Result</th>
                <th className="p-3 font-semibold">Severity</th>
                <th className="p-3 font-semibold w-1/2">Evidence</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-300">
              {analysis.rule_results?.map((rule, idx) => (
                <tr key={idx} className="border-b border-gray-800 hover:bg-gray-800">
                  <td className="p-3 font-medium text-white">{rule.rule_name}</td>
                  <td className="p-3"><ComplianceBadge result={rule.result} /></td>
                  <td className={`p-3 text-xs ${rule.severity === 'BLOCKING' ? 'text-red-400' : 'text-gray-400'}`}>{rule.severity}</td>
                  <td className="p-3 text-gray-400 whitespace-normal">{rule.evidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ComplianceGovernanceCenter;
