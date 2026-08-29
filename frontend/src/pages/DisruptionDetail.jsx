import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Clock, MapPin, AlertTriangle, Info, Truck, ExternalLink, Factory, Activity, CheckCircle, ShieldCheck, XCircle, Check, Loader2, Package } from 'lucide-react';
import SeverityBadge from '../components/SeverityBadge';
import ModeBadge from '../components/ModeBadge';
import { format } from 'date-fns';
import SmartRecommendationCenter from '../components/SmartRecommendationCenter';
import LogisticsResilienceCenter from '../components/LogisticsResilienceCenter';
import InventoryOptimizationCenter from '../components/InventoryOptimizationCenter';
import ComplianceGovernanceCenter from '../components/ComplianceGovernanceCenter';
import GuardianValidationCenter from '../components/GuardianValidationCenter';

const API_BASE = 'http://localhost:3000/api';

const DisruptionDetail = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [impactData, setImpactData] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [scenariosData, setScenariosData] = useState(null);
  const [generatingScenarios, setGeneratingScenarios] = useState(false);
  
  const [recommendationData, setRecommendationData] = useState(null);
  const [generatingRecommendation, setGeneratingRecommendation] = useState(false);
  
  const [logisticsData, setLogisticsData] = useState(null);
  const [analyzingLogistics, setAnalyzingLogistics] = useState(false);
  
  const [inventoryData, setInventoryData] = useState(null);
  const [optimizingInventory, setOptimizingInventory] = useState(false);

  const [complianceData, setComplianceData] = useState(null);
  const [runningCompliance, setRunningCompliance] = useState(false);

  const [guardianData, setGuardianData] = useState(null);
  const [runningGuardian, setRunningGuardian] = useState(false);

  const runImpactAnalysis = async () => {
    setAnalyzing(true);
    try {
      const res = await axios.post(`${API_BASE}/impact-analysis/${id}`);
      setImpactData(res.data.impact);
    } catch (err) {
      console.error("Impact Analysis Error:", err);
      alert("Analysis failed. See console.");
    } finally {
      setAnalyzing(false);
    }
  };

  const generateScenarios = async () => {
    if (!impactData || !impactData.impact_id) return;
    setGeneratingScenarios(true);
    try {
      const res = await axios.post(`${API_BASE}/scenario-planning/${impactData.impact_id}`);
      setScenariosData(res.data.result);
    } catch (err) {
      console.error("Scenario Generation Error:", err);
      alert("Scenario generation failed. See console.");
    } finally {
      setGeneratingScenarios(false);
    }
  };

  const generateRecommendation = async () => {
    if (!scenariosData || !scenariosData.scenario_analysis_id) return;
    setGeneratingRecommendation(true);
    try {
      const res = await axios.post(`${API_BASE}/recommendations/${scenariosData.scenario_analysis_id}`);
      setRecommendationData(res.data.result);
    } catch (err) {
      console.error("Recommendation Error:", err);
      alert("Smart Recommendation failed. See console.");
    } finally {
      setGeneratingRecommendation(false);
    }
  };

  const analyzeLogistics = async () => {
    if (!scenariosData || !scenariosData.scenario_analysis_id) return;
    setAnalyzingLogistics(true);
    try {
      const res = await axios.post(`${API_BASE}/logistics/${scenariosData.scenario_analysis_id}`);
      setLogisticsData(res.data.result);
    } catch (err) {
      console.error("Logistics Error:", err);
      alert("Logistics Analysis failed. See console.");
    } finally {
      setAnalyzingLogistics(false);
    }
  };

  const optimizeInventory = async () => {
    if (!scenariosData || !scenariosData.scenario_analysis_id) return;
    setOptimizingInventory(true);
    try {
      const res = await axios.post(`${API_BASE}/inventory-optimization/${scenariosData.scenario_analysis_id}`);
      setInventoryData(res.data.result);
    } catch (err) {
      console.error("Inventory Error:", err);
      alert("Inventory Optimization failed. See console.");
    } finally {
      setOptimizingInventory(false);
    }
  };

  const runCompliance = async () => {
    if (!scenariosData || !scenariosData.scenario_analysis_id) return;
    setRunningCompliance(true);
    try {
      // Send aggregated payload
      const payload = {
        disruption_event_id: id,
        impact_analysis_id: impactData?.impact_id,
        scenario_analysis_id: scenariosData?.scenario_analysis_id,
        human_priority: impactData?.human_priority,
        product: {
           id: impactData?.product,
           category: impactData?.product,
           cold_chain_required: impactData?.product === 'CRITICAL_VACCINE',
           temperature_requirement: impactData?.product === 'CRITICAL_VACCINE' ? '2°C–8°C' : null
        },
        logistics: logisticsData,
        inventory: inventoryData,
        source_facility: {
           facility_id: inventoryData?.recommended_transfer_plan?.transfers[0]?.source_facility_id,
           cold_chain_capable: true // synthetic
        },
        destination_facility: {
           facility_id: inventoryData?.destination_facility_id,
           cold_chain_capable: true
        },
        supplier_id: 'SUP-001',
        supplier_eligible: true,
        batches: [
           { batch_id: 'B-100', status: 'RELEASED' }
        ],
        proposed_quantity: inventoryData?.recommended_transfer_plan?.transfers[0]?.quantity
      };
      
      const res = await axios.post(`${API_BASE}/compliance/${scenariosData.scenario_analysis_id}`, payload);
      setComplianceData(res.data);
    } catch (err) {
      console.error("Compliance Error:", err);
      alert("Compliance Governance failed. See console.");
    } finally {
      setRunningCompliance(false);
    }
  };

  const runGuardian = async () => {
    if (!complianceData || !complianceData.recommendation_id) return;
    setRunningGuardian(true);
    try {
      const transferPlan = inventoryData?.recommended_transfer_plan || {};
      const transferSourceId = transferPlan.transfers?.[0]?.source_facility_id;
      const sourceCandidate = inventoryData?.candidate_sources?.find(c => c.source_facility_id === transferSourceId) || {};
      const transferQty = transferPlan.transfers?.[0]?.quantity || 0;

      const payload = {
        disruption_event_id: id,
        impact_analysis_id: impactData?.impact_id,
        scenario_analysis_id: scenariosData?.scenario_analysis_id,
        recommendation_id: complianceData.recommendation_id,
        logistics_analysis_id: logisticsData?.logistics_analysis_id || logisticsData?._id || 'LOG-DEMO',
        inventory_analysis_id: inventoryData?.inventory_analysis_id || inventoryData?._id || 'INV-DEMO',
        compliance_analysis_id: complianceData?.compliance_analysis_id || complianceData?._id || 'CMP-DEMO',
        product: {
           id: impactData?.product,
           category: impactData?.product,
           cold_chain_required: impactData?.product === 'CRITICAL_VACCINE',
           temperature_requirement: impactData?.product === 'CRITICAL_VACCINE' ? '2°C–8°C' : null
        },
        logistics: logisticsData,
        inventory: {
            inventory_analysis_id: inventoryData?.inventory_analysis_id ?? inventoryData?._id ?? 'INV-DEMO',
            available: sourceCandidate.available_inventory ?? sourceCandidate.usable_inventory ?? 20000,
            reserved: sourceCandidate.reserved_inventory ?? 0,
            quarantined: sourceCandidate.quarantined_inventory ?? 0,
            expired: sourceCandidate.expired_inventory ?? 0,
            usable: sourceCandidate.usable_inventory ?? 20000,
            proposed_quantity: transferQty ?? 12000,
            eligible_quantity: sourceCandidate.transferable_surplus ?? 14000,
            daily_consumption: sourceCandidate.daily_demand ?? 100,
            coverage_days: sourceCandidate.current_coverage_days ?? 140,
            batches: [
               { batch_id: 'B-100', status: 'RELEASED' }
            ]
        },
        compliance: complianceData,
        supplier: { provenance_claim: 'SYNTHETIC VERIFIED' },
        data_mode: 'SYNTHETIC'
      };
      
      const res = await axios.post(`${API_BASE}/guardian/${complianceData.recommendation_id}/validate`, payload);
      setGuardianData(res.data);
    } catch (err) {
      console.error("Guardian Error:", err);
      alert("Guardian Validation failed. See console.");
    } finally {
      setRunningGuardian(false);
    }
  };

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await axios.get(`${API_BASE}/disruptions/${id}`);
        setEvent(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  if (loading) return <div>Loading event details...</div>;
  if (!event) return <div>Event not found.</div>;

  return (
    <div className="animate-fade-in">
      <Link to="/" className="text-secondary flex items-center gap-sm" style={{ textDecoration: 'none', marginBottom: '1.5rem', display: 'inline-flex' }}>
        <ArrowLeft size={16} /> Back to Command Center
      </Link>
      
      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: '1rem' }}>
          <div className="flex gap-md items-center">
            <SeverityBadge severity={event.severity} />
            <span className="text-sm" style={{ color: 'var(--accent-purple)' }}>{event.status}</span>
            <ModeBadge mode={event.data_mode} />
          </div>
          <span className="text-sm text-secondary flex items-center gap-sm">
            <Clock size={14} /> Detected: {format(new Date(event.detected_at), 'PPpp')}
          </span>
        </div>
        
        <h1 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{event.title}</h1>
        
        <div className="flex gap-lg text-secondary text-sm" style={{ marginBottom: '2rem' }}>
          <span className="flex items-center gap-sm"><MapPin size={14} /> {event.location?.country} {event.location?.city ? `- ${event.location.city}` : ''}</span>
          <span className="flex items-center gap-sm"><Info size={14} /> Type: {event.event_type}</span>
          <span className="flex items-center gap-sm"><AlertTriangle size={14} /> AI Confidence: {Math.round(event.confidence * 100)}%</span>
        </div>

        <div className="grid grid-cols-2 gap-lg">
          <div>
            <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Event Summary</h3>
            <p className="text-secondary" style={{ lineHeight: '1.7' }}>{event.description}</p>
            
            <h3 style={{ marginTop: '2rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>Data Provenance</h3>
            <div className="p-4 bg-black/20 rounded-lg border border-white/5 text-sm space-y-2">
              <div className="grid grid-cols-3 gap-2 text-secondary">
                <div>Source:</div><div className="col-span-2 font-mono text-white">{event.source_signals?.[0] || 'Unknown'}</div>
                <div>Evidence Level:</div><div className="col-span-2 text-accent-blue">{event.evidence_level?.replace(/_/g, ' ') || 'SIMULATED'}</div>
                <div>Data Mode:</div><div className="col-span-2 text-accent-purple">{event.data_mode}</div>
                {event.raw_data?.properties?.url && (
                  <>
                    <div>Source URL:</div>
                    <div className="col-span-2">
                      <a href={event.raw_data.properties.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-400 hover:text-blue-300">
                        Verify External Source <ExternalLink size={12}/>
                      </a>
                    </div>
                  </>
                )}
                {event.raw_data?.properties?.mag && (
                  <><div>Magnitude:</div><div className="col-span-2 text-white">{event.raw_data.properties.mag}</div></>
                )}
              </div>
            </div>

            <h3 style={{ marginTop: '2rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>Geographic Exposure</h3>
            {event.affected_facilities && event.affected_facilities.length > 0 ? (
              <div className="space-y-3">
                <div className="text-sm text-secondary mb-2">The following facilities are potentially exposed based on event-specific geographic proximity rules. This does not confirm operational damage.</div>
                {event.affected_facilities.map(facility => (
                  <div key={facility.facility_id} className="p-3 bg-red-950/20 border border-red-500/20 rounded-lg flex items-start gap-3">
                    <Factory className="text-red-400 mt-1" size={18} />
                    <div>
                      <div className="font-bold text-red-200">{facility.facility_name}</div>
                      <div className="text-xs text-red-300/70 mb-1">{facility.facility_type?.replace(/_/g, ' ')} • {facility.criticality} Criticality</div>
                      <div className="text-xs text-secondary">Distance: {facility.distance_km} km ({facility.proximity_status?.replace(/_/g, ' ')})</div>
                      <div className="text-xs text-secondary/70 italic mt-1">{facility.exposure_basis || facility.exposure_reason}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-green-950/20 border border-green-500/20 rounded-lg text-sm text-green-400">
                No mapped facilities or suppliers are within the geographic exposure radius for this event.
              </div>
            )}
          </div>
          
          <div>
            <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Potential Impacts</h3>
            <div className="flex flex-col gap-sm">
              {event.potential_impacts?.length > 0 ? (
                event.potential_impacts.map(impact => (
                  <div key={impact} className="flex items-center gap-sm p-sm" style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '4px' }}>
                    <AlertTriangle size={14} className="text-muted" />
                    <span className="text-sm text-secondary">{impact.replace(/_/g, ' ')}</span>
                  </div>
                ))
              ) : (
                <span className="text-muted text-sm">No specific impacts identified yet.</span>
              )}
            </div>

            <h3 style={{ marginTop: '2rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>AI Classification Reasoning</h3>
            <p className="text-secondary text-sm" style={{ fontStyle: 'italic', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px' }}>
              {event.reasoning_summary || "No reasoning summary provided."}
            </p>
            
            <div className="mt-xl p-md" style={{ border: '1px dashed var(--accent-blue)', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.05)' }}>
              <h3 className="text-lg font-bold text-blue-400 mb-2">Pharmaceutical Impact Analysis (Agent 2)</h3>
              
              {!impactData && !analyzing && (
                <div>
                  <p className="text-sm text-secondary mb-4">Agent 1 has successfully established external event validity and geographic proximity. Agent 2 (Pharma Impact Analysis) must be manually triggered to traverse the synthetic supply chain graph.</p>
                  <button className="btn btn-primary bg-purple-600 hover:bg-purple-700" onClick={runImpactAnalysis}>
                    [ RUN IMPACT ANALYSIS ]
                  </button>
                </div>
              )}

              {analyzing && <div className="text-blue-400 animate-pulse">Running deterministic traversal and risk calculation...</div>}

              {impactData && (
                <div className="space-y-4 animate-fade-in">
                  <div>
                    <div className="text-xs text-secondary uppercase font-bold">What does it mean for our business?</div>
                    <div className={`text-lg font-bold ${impactData.business_impact_level === 'CRITICAL' || impactData.business_impact_level === 'HIGH' ? 'text-red-400' : 'text-green-400'}`}>
                      BUSINESS IMPACT: {impactData.business_impact_level}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-secondary uppercase font-bold">What is the human priority?</div>
                    <div className={`text-lg font-bold ${impactData.human_priority === 'CRITICAL' ? 'text-red-400' : 'text-orange-400'}`}>
                      HUMAN PRIORITY: {impactData.human_priority}
                    </div>
                  </div>

                  {impactData.impact_amplifiers && impactData.impact_amplifiers.length > 0 && (
                    <div className="p-3 bg-red-950/20 border border-red-500/20 rounded">
                      <div className="text-xs text-secondary uppercase font-bold mb-2">Why is this high risk?</div>
                      <div className="flex flex-col gap-1">
                        {impactData.impact_amplifiers.map(amp => (
                          <span key={amp} className="text-sm text-red-300 flex items-center gap-2">
                            <AlertTriangle size={12}/> {amp.replace(/_/g, ' ')}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="p-3 bg-black/20 rounded border border-gray-700 mt-4 text-sm text-gray-300 italic">
                    "{impactData.narrative}"
                  </div>

                  <div className="mt-4 pt-4 border-t border-blue-500/30 text-center">
                    <div className="text-green-400 font-bold flex items-center justify-center gap-2">
                      <CheckCircle size={16}/> READY FOR SCENARIO PLANNING (AGENT 3)
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* AGENT 3 - RECOVERY COMMAND CENTER */}
            {impactData && (
              <div className="mt-xl p-md" style={{ border: '1px dashed var(--accent-orange)', borderRadius: '8px', background: 'rgba(249, 115, 22, 0.05)' }}>
                <h3 className="text-lg font-bold text-orange-400 mb-2 flex items-center gap-2">
                  <ShieldCheck size={20}/> Recovery Scenario Command Center (Agent 3)
                </h3>

                {!scenariosData && !generatingScenarios && (
                  <div>
                    <p className="text-sm text-secondary mb-4">
                      Agent 3 provides decision-support by deterministically generating, filtering, and scoring feasible recovery strategies based on synthetic logistics data.
                    </p>
                    <button className="btn btn-primary bg-orange-600 hover:bg-orange-700" onClick={generateScenarios}>
                      [ GENERATE RECOVERY SCENARIOS ]
                    </button>
                  </div>
                )}

                {generatingScenarios && <div className="text-orange-400 animate-pulse">Filtering infeasible options and scoring trade-offs...</div>}

                {scenariosData && (
                  <div className="space-y-6 animate-fade-in">
                    
                    {/* SCENARIO COMPARISON TABLE */}
                    <div>
                      <h4 className="text-sm text-orange-300 uppercase font-bold mb-3 border-b border-orange-500/30 pb-1">Scenario Comparison</h4>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-gray-300">
                          <thead className="text-xs uppercase bg-black/40 text-gray-400">
                            <tr>
                              <th className="px-4 py-2">Scenario</th>
                              <th className="px-4 py-2">Status</th>
                              <th className="px-4 py-2">Time</th>
                              <th className="px-4 py-2">Score</th>
                            </tr>
                          </thead>
                          <tbody>
                            {scenariosData.scenarios.map(s => (
                              <tr key={s.scenario_id} className={`border-b border-gray-800 ${s.scenario_id === scenariosData.recommended_scenario_id ? 'bg-orange-900/20' : ''}`}>
                                <td className="px-4 py-3 font-medium text-white">{s.title}</td>
                                <td className="px-4 py-3">
                                  {s.feasibility.status === 'FEASIBLE' 
                                    ? <span className="text-green-400 flex items-center gap-1"><Check size={12}/> FEASIBLE</span> 
                                    : <span className="text-red-400 flex items-center gap-1"><XCircle size={12}/> INFEASIBLE</span>}
                                </td>
                                <td className="px-4 py-3">{s.estimated_recovery_time_days > 0 ? `${s.estimated_recovery_time_days} Days` : 'N/A'}</td>
                                <td className="px-4 py-3 font-mono font-bold text-orange-300">{s.overall_score}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* RECOMMENDATION EXPLANATION MOVED TO AGENT 4 */}
                  </div>
                )}
              </div>
            )}

            {/* AGENT 4 - SMART RECOMMENDATION CENTER */}
            {scenariosData && (
              <div className="mt-xl">
                {!recommendationData && !generatingRecommendation && (
                   <div className="flex justify-center mt-4 mb-4">
                     <button className="btn btn-primary bg-indigo-600 hover:bg-indigo-700 w-full py-4 text-lg font-bold shadow-lg shadow-indigo-900/50" onClick={generateRecommendation}>
                       [ GENERATE SMART RECOMMENDATION ]
                     </button>
                   </div>
                )}

                {generatingRecommendation && <div className="text-indigo-400 animate-pulse text-center mt-4">Validating eligibility and calculating smart recommendation...</div>}

                {recommendationData && (
                   <SmartRecommendationCenter 
                      recommendation={recommendationData} 
                      impact={impactData}
                   />
                )}
                
                {/* AGENT 5 LOGISTICS BUTTON */}
                {recommendationData && !logisticsData && (
                  <div className="mt-8 text-center">
                    <button
                      onClick={analyzeLogistics}
                      disabled={analyzingLogistics}
                      className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-8 rounded-full shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2 mx-auto disabled:opacity-50"
                    >
                      {analyzingLogistics ? (
                        <>
                          <Loader2 className="animate-spin h-5 w-5" />
                          ANALYZING LOGISTICS...
                        </>
                      ) : (
                        <>
                          <Truck className="h-5 w-5" />
                          ANALYZE LOGISTICS (AGENT 5)
                        </>
                      )}
                    </button>
                  </div>
                )}

                {logisticsData && (
                  <LogisticsResilienceCenter analysis={logisticsData} />
                )}
                
                {/* AGENT 6 INVENTORY BUTTON */}
                {logisticsData && !inventoryData && (
                  <div className="mt-8 text-center">
                    <button
                      onClick={optimizeInventory}
                      disabled={optimizingInventory}
                      className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 px-8 rounded-full shadow-lg shadow-purple-500/30 transition-all flex items-center justify-center gap-2 mx-auto disabled:opacity-50"
                    >
                      {optimizingInventory ? (
                        <>
                          <Loader2 className="animate-spin h-5 w-5" />
                          OPTIMIZING INVENTORY...
                        </>
                      ) : (
                        <>
                          <Package className="h-5 w-5" />
                          OPTIMIZE INVENTORY (AGENT 6)
                        </>
                      )}
                    </button>
                  </div>
                )}

                {inventoryData && (
                  <InventoryOptimizationCenter analysis={inventoryData} />
                )}

                {/* AGENT 7 COMPLIANCE BUTTON */}
                {inventoryData && !complianceData && (
                  <div className="mt-8 text-center">
                    <button
                      onClick={runCompliance}
                      disabled={runningCompliance}
                      className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-8 rounded-full shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2 mx-auto disabled:opacity-50"
                    >
                      {runningCompliance ? (
                        <>
                          <Loader2 className="animate-spin h-5 w-5" />
                          RUNNING GOVERNANCE CHECKS...
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="h-5 w-5" />
                          RUN COMPLIANCE (AGENT 7)
                        </>
                      )}
                    </button>
                  </div>
                )}

                {complianceData && (
                  <>
                    <ComplianceGovernanceCenter analysis={complianceData} />
                    
                    {/* AGENT 8 GUARDIAN BUTTONS */}
                    {!guardianData && (
                      <div className="mt-8 flex justify-center">
                        {complianceData.guardian_handoff_status === 'READY_FOR_GUARDIAN' && (
                          <button 
                            onClick={runGuardian}
                            disabled={runningGuardian}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 px-12 rounded shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all flex items-center gap-2"
                          >
                            {runningGuardian ? <Loader2 className="animate-spin h-5 w-5" /> : <CheckCircle className="h-5 w-5"/>}
                            {runningGuardian ? "SYSTEM VALIDATING..." : "SEND TO GUARDIAN (AGENT 8)"}
                          </button>
                        )}
                        {complianceData.guardian_handoff_status === 'BLOCKED_BEFORE_GUARDIAN' && (
                          <button disabled className="bg-red-900/50 text-red-300 font-bold py-4 px-12 rounded border border-red-500/50 cursor-not-allowed flex items-center gap-2">
                            <XCircle className="h-5 w-5"/> BLOCKED BEFORE GUARDIAN
                          </button>
                        )}
                        {complianceData.guardian_handoff_status === 'PENDING_GUARDIAN_REVIEW' && (
                          <button disabled className="bg-yellow-600/50 text-yellow-300 font-bold py-4 px-12 rounded cursor-not-allowed flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5"/> PENDING GOVERNANCE REVIEW
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}

                {guardianData && (
                  <GuardianValidationCenter 
                    validation={guardianData} 
                    onValidationUpdate={setGuardianData} 
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisruptionDetail;
