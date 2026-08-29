import React, { useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:3000/api';

const SmartRecommendationCenter = ({ recommendation, impact, onRefresh }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(recommendation?.guardian_handoff_status || 'NOT_READY');

  const handleGuardianHandoff = async () => {
    try {
      setIsSubmitting(true);
      const res = await axios.post(`${API_BASE}/recommendations/${recommendation.recommendation_id}/submit-to-guardian`);
      setSubmitStatus(res.data.status);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
      alert('Failed to submit to Guardian');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!recommendation) return null;

  const { primary_recommendation: primary, backup_option: backup, why_this_option, why_not_others, robustness } = recommendation;

  return (
    <div className="bg-gray-800 rounded-lg shadow-xl overflow-hidden mt-6">
      <div className="bg-gradient-to-r from-purple-900 to-indigo-900 p-4 flex justify-between items-center border-b border-purple-500/30">
        <h2 className="text-xl font-bold text-white flex items-center">
          <svg className="w-6 h-6 mr-2 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
          SMART RECOMMENDATION CENTER
        </h2>
        <span className="bg-indigo-900/50 text-indigo-300 text-xs px-2 py-1 rounded border border-indigo-700/50">AGENT 4</span>
      </div>

      <div className="p-6 space-y-8 text-gray-300">
        
        {/* Section 1: IMPACT CONTEXT */}
        <div className="border border-gray-700 rounded-lg p-4 bg-gray-850">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-700 pb-2">1. Impact Context</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div><span className="text-gray-500 text-xs block">Business Impact</span><span className={`font-mono text-sm ${impact.business_impact_level === 'CRITICAL' ? 'text-red-400' : 'text-gray-300'}`}>{impact.business_impact_level}</span></div>
            <div><span className="text-gray-500 text-xs block">Human Priority</span><span className={`font-mono text-sm ${impact.human_priority === 'CRITICAL' ? 'text-red-400' : 'text-gray-300'}`}>{impact.human_priority}</span></div>
            <div><span className="text-gray-500 text-xs block">Products Affected</span><span className="font-mono text-sm truncate">{impact.product_impacts?.[0]?.name || 'N/A'}</span></div>
          </div>
        </div>

        {/* Section 2: RECOMMENDED ACTION */}
        <div className="border-2 border-purple-500/50 rounded-lg p-5 bg-purple-900/10">
          <h3 className="text-sm font-semibold text-purple-400 uppercase tracking-wider mb-2">2. Recommended Action</h3>
          {primary ? (
            <div>
              <div className="text-2xl font-bold text-white mb-4">RECOMMENDED: {primary.title.toUpperCase()}</div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div><span className="text-gray-500 text-xs block">Recommendation Score</span><span className="font-mono text-lg text-green-400">{primary.recommendation_score} / 100</span></div>
                <div><span className="text-gray-500 text-xs block">Confidence</span><span className="font-mono text-lg text-blue-400">{primary.confidence}</span></div>
                <div><span className="text-gray-500 text-xs block">Robustness</span><span className="font-mono text-lg text-gray-300">{robustness || 'ROBUST'}</span></div>
              </div>
              <div className="bg-gray-900 p-3 rounded text-sm font-mono text-gray-400">
                Status: <span className="text-yellow-400">{recommendation.status}</span>
              </div>
            </div>
          ) : (
            <div className="text-xl font-bold text-red-400">ESCALATE FOR HUMAN REVIEW</div>
          )}
        </div>

        {/* Section 3: WHY THIS OPTION? */}
        <div className="border border-gray-700 rounded-lg p-4 bg-gray-850">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-700 pb-2 flex justify-between">
            <span>3. Why This Option?</span>
            {recommendation.llm_used && <span className="text-xs text-blue-400 flex items-center"><svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>LLM Generated Narrative</span>}
          </h3>
          <p className="text-sm leading-relaxed text-gray-300 italic">"{why_this_option}"</p>
        </div>

        {/* Section 5 & 6: WHY NOT THE OTHERS? & BACKUP OPTION */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="border border-gray-700 rounded-lg p-4 bg-gray-850">
             <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-700 pb-2">Why Not The Others?</h3>
             <ul className="space-y-3">
               {why_not_others.map((opt, i) => (
                 <li key={i} className="text-sm">
                   <div className="font-semibold text-gray-200">{opt.title}</div>
                   <div className="flex items-center text-xs mt-1">
                     <span className={`mr-2 font-mono ${opt.status === 'INFEASIBLE' ? 'text-red-400' : 'text-yellow-400'}`}>
                       {opt.status === 'INFEASIBLE' ? '❌' : '⚠'} {opt.status}
                     </span>
                     <span className="text-gray-400">Reason: {opt.reason}</span>
                   </div>
                 </li>
               ))}
               {why_not_others.length === 0 && <li className="text-xs text-gray-500">No alternatives generated.</li>}
             </ul>
          </div>
          <div className="space-y-6">
            <div className="border border-gray-700 rounded-lg p-4 bg-gray-850">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-700 pb-2">Backup Option</h3>
              {backup ? (
                <div>
                  <div className="text-lg font-bold text-gray-200">BACKUP: {backup.title}</div>
                  <div className="text-xs text-gray-400 mt-1">Ready for execution if primary fails.</div>
                </div>
              ) : (
                <div className="text-gray-500 text-sm">NO VERIFIED BACKUP AVAILABLE</div>
              )}
            </div>
            <div className="border border-gray-700 rounded-lg p-4 bg-gray-850">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-700 pb-2">Specialist Status</h3>
              <div className="space-y-2 text-xs font-mono text-gray-400">
                <div>LOGISTICS: <span className="text-yellow-500">Awaiting Agent 5</span></div>
                <div>INVENTORY: <span className="text-yellow-500">Awaiting Agent 6</span></div>
                <div>COMPLIANCE: <span className="text-yellow-500">Awaiting Agent 7</span></div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SmartRecommendationCenter;
