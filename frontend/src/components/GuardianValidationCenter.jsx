import React, { useState } from 'react';
import { Shield, ShieldAlert, CheckCircle, XCircle, AlertTriangle, Key, Cpu, Info, Database, FileSignature } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:3000/api';

const CheckBadge = ({ result }) => {
  switch (result) {
    case 'PASS': return <span className="text-green-400 font-bold flex items-center gap-1"><CheckCircle className="h-4 w-4"/> PASS</span>;
    case 'FAIL': return <span className="text-red-400 font-bold flex items-center gap-1"><XCircle className="h-4 w-4"/> FAIL</span>;
    case 'REVIEW_REQUIRED': return <span className="text-yellow-400 font-bold flex items-center gap-1"><AlertTriangle className="h-4 w-4"/> REVIEW</span>;
    case 'WARNING': return <span className="text-orange-400 font-bold flex items-center gap-1"><AlertTriangle className="h-4 w-4"/> WARN</span>;
    default: return <span className="text-gray-400 flex items-center gap-1"><Info className="h-4 w-4"/> N/A</span>;
  }
};

const GuardianValidationCenter = ({ validation, onValidationUpdate }) => {
  const [submitting, setSubmitting] = useState(false);

  if (!validation) return null;

  const handleDecision = async (decision) => {
    setSubmitting(true);
    try {
      const res = await axios.post(`${API_BASE}/guardian/${validation.recommendation_id}/human-decision`, {
        decision
      });
      if (onValidationUpdate) onValidationUpdate(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to submit human decision.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-8 border border-gray-700 bg-gray-900 rounded-xl overflow-hidden shadow-2xl relative">
      {/* Decorative background pulse if validated */}
      {validation.validation_status === 'VALIDATED' && (
        <div className="absolute top-0 left-0 w-full h-full bg-emerald-900/10 pointer-events-none animate-pulse"></div>
      )}

      {/* Header */}
      <div className="bg-black/50 p-6 border-b border-gray-700 flex justify-between items-start relative z-10">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Shield className="h-7 w-7 text-emerald-400" />
            GUARDIAN VALIDATION
          </h2>
          <div className="text-sm text-gray-400 mt-1 flex items-center gap-2">
            <Cpu className="h-4 w-4"/> INDEPENDENT SYSTEM VALIDATION & TRUST ENGINE
          </div>
        </div>
        
        {/* Overall Status Box */}
        <div className={`p-4 rounded-lg border min-w-[250px] text-right ${
          validation.validation_status === 'VALIDATED' ? 'bg-emerald-900/20 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]' :
          validation.validation_status === 'BLOCKED' ? 'bg-red-900/20 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]' :
          validation.validation_status === 'INVALID' ? 'bg-orange-900/20 border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.2)]' :
          'bg-yellow-900/20 border-yellow-500/50'
        }`}>
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Validation Status</div>
          <div className="text-2xl font-black tracking-widest flex items-center justify-end gap-2">
            {validation.validation_status === 'VALIDATED' && <span className="text-emerald-400">VALIDATED</span>}
            {validation.validation_status === 'BLOCKED' && <span className="text-red-500 flex items-center gap-2"><ShieldAlert className="h-6 w-6"/> BLOCKED</span>}
            {validation.validation_status === 'INVALID' && <span className="text-orange-500">INVALID</span>}
            {validation.validation_status === 'REVIEW_REQUIRED' && <span className="text-yellow-400">REVIEW REQUIRED</span>}
            {validation.validation_status === 'INVALIDATED_BY_HUMAN_MODIFICATION' && <span className="text-gray-400 text-lg">INVALIDATED (MODIFIED)</span>}
          </div>
        </div>
      </div>

      <div className="p-6 relative z-10">
        
        {/* Blockchain Audit Banner */}
        <div className="mb-8 p-4 bg-blue-950/20 border border-blue-900/50 rounded-lg flex items-center justify-between">
           <div className="flex items-center gap-3">
             <Key className="h-6 w-6 text-blue-400" />
             <div>
               <div className="text-blue-300 font-bold text-sm">DECISION PACKAGE HASH (SHA-256)</div>
               <div className="text-xs text-blue-200/50 font-mono mt-1 break-all select-all">{validation.decision_package_hash}</div>
             </div>
           </div>
           <div className="text-right">
             <div className="text-xs text-blue-400/70 font-bold uppercase">Audit Layer</div>
             <div className="text-sm font-bold text-blue-300">{validation.blockchain_audit_status?.replace(/_/g, ' ')}</div>
           </div>
        </div>

        {/* Critical Failures (If Any) */}
        {validation.critical_failures && validation.critical_failures.length > 0 && (
          <div className="mb-8 bg-red-950/40 border border-red-500/50 rounded-lg p-5">
             <h3 className="text-red-400 font-bold flex items-center gap-2 mb-3 text-lg">
                <ShieldAlert className="h-6 w-6"/> CRITICAL GUARDIAN BLOCK
             </h3>
             <div className="space-y-3">
               {validation.critical_failures.map((block, idx) => (
                  <div key={idx} className="bg-red-950/60 p-4 rounded border border-red-500/30">
                    <div className="font-bold text-white mb-1">{block.check_name}</div>
                    <div className="text-sm text-red-200 mb-2">{block.evidence}</div>
                    <div className="grid grid-cols-2 gap-4 text-xs font-mono mt-3 p-2 bg-black/40 rounded">
                      <div><span className="text-red-400">Expected:</span> {String(block.expected)}</div>
                      <div><span className="text-red-400">Actual:</span> {String(block.actual)}</div>
                    </div>
                  </div>
               ))}
             </div>
          </div>
        )}

        {/* Checklist */}
        <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-700 pb-2 flex items-center gap-2">
          <Database className="h-5 w-5 text-gray-400"/> INDEPENDENT VERIFICATION DOMAINS
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
           {validation.checks && validation.checks.map((check, idx) => (
             <div key={idx} className="flex items-start justify-between p-3 bg-gray-800/50 rounded border border-gray-700/50 hover:bg-gray-800 transition-colors">
                <div>
                  <div className="font-semibold text-sm text-gray-200">{check.check_name}</div>
                  <div className="text-xs text-gray-500 mt-1">{check.explanation}</div>
                </div>
                <div className="ml-4 shrink-0">
                  <CheckBadge result={check.result} />
                </div>
             </div>
           ))}
        </div>

        {/* Human Approval Section */}
        <div className="mt-8 pt-8 border-t border-gray-700">
           {validation.validation_status === 'VALIDATED' && validation.human_approval_status === 'PENDING_APPROVAL' && (
              <div className="text-center">
                 <h3 className="text-xl font-bold text-white mb-2 flex justify-center items-center gap-2">
                   <FileSignature className="h-6 w-6 text-emerald-400"/>
                   PENDING HUMAN APPROVAL
                 </h3>
                 <p className="text-gray-400 text-sm mb-6 max-w-2xl mx-auto">
                   The system has independently verified all constraints, provenance, and calculations. The decision package is safe to proceed. As the accountable human authority, please review and approve.
                 </p>
                 
                 <div className="flex justify-center gap-4">
                   <button 
                     onClick={() => handleDecision('REJECT')}
                     disabled={submitting}
                     className="px-6 py-3 rounded font-bold text-red-400 border border-red-500/30 hover:bg-red-950/50 transition-all"
                   >
                     [ REJECT ]
                   </button>
                   <button 
                     onClick={() => handleDecision('APPROVE')}
                     disabled={submitting}
                     className="px-10 py-3 rounded font-black text-white bg-emerald-600 hover:bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all"
                   >
                     APPROVE RECOVERY
                   </button>
                   <button 
                     disabled
                     className="px-6 py-3 rounded font-bold text-gray-400 border border-gray-700 opacity-50 cursor-not-allowed"
                   >
                     [ MODIFY & REVALIDATE ]
                   </button>
                 </div>
              </div>
           )}

           {validation.human_approval_status === 'APPROVED' && (
              <div className="p-6 bg-emerald-950/20 border border-emerald-500/30 rounded-lg text-center">
                 <div className="text-emerald-400 font-black text-2xl mb-2 flex justify-center items-center gap-2">
                   <CheckCircle className="h-8 w-8"/> HUMAN APPROVED
                 </div>
                 <div className="text-emerald-300/70 text-sm">
                   ELIGIBLE FOR EXECUTION • {new Date(validation.human_approval_timestamp).toLocaleString()}
                 </div>
                 <div className="mt-4 inline-block px-4 py-1 rounded bg-black/50 text-gray-400 text-xs font-mono border border-gray-800">
                   EXECUTION STATUS: {validation.execution_status}
                 </div>
              </div>
           )}

           {validation.human_approval_status === 'REJECTED' && (
              <div className="p-6 bg-red-950/20 border border-red-500/30 rounded-lg text-center">
                 <div className="text-red-400 font-black text-2xl mb-2 flex justify-center items-center gap-2">
                   <XCircle className="h-8 w-8"/> HUMAN REJECTED
                 </div>
                 <div className="text-red-300/70 text-sm">
                   RECOVERY ABORTED • {new Date(validation.human_approval_timestamp).toLocaleString()}
                 </div>
              </div>
           )}
           
           {validation.validation_status === 'BLOCKED' && (
              <div className="text-center">
                 <button disabled className="px-8 py-3 rounded font-bold text-gray-400 border border-gray-700 bg-gray-900 cursor-not-allowed">
                   [ RETURN FOR REVALIDATION ]
                 </button>
                 <p className="text-xs text-gray-500 mt-3">Human approval disabled while Guardian Block is active.</p>
              </div>
           )}
        </div>

      </div>
    </div>
  );
};

export default GuardianValidationCenter;
