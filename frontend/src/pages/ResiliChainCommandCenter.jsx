import API_BASE from '../config';
import React, { useState, useEffect } from 'react';
import { PlayCircle, CheckCircle, AlertTriangle, ShieldCheck, FileText, ArrowRight, Activity, MapPin, Truck, RefreshCw } from 'lucide-react';
import axios from 'axios';
import NetworkMap from '../components/NetworkMap';
import { Button, Steps, Card, Row, Col, Alert, Spin, Tag, Descriptions, Select, Divider, Statistic, message } from 'antd';

const { Option } = Select;

const ResiliChainCommandCenter = () => {
  const [scenarios, setScenarios] = useState([]);
  const [selectedScenario, setSelectedScenario] = useState('NEPAL_FLOOD_CRITICAL_VACCINE');
  const [pipeline, setPipeline] = useState(null);
  const [context, setContext] = useState(null);
  const [loading, setLoading] = useState(false);
  const [animateProgress, setAnimateProgress] = useState(0);
  const [mockFacilities, setMockFacilities] = useState([]);

  useEffect(() => {
    // Fetch scenarios
    axios.get(`${API_BASE}/scenarios`).then(res => {
      setScenarios(res.data);
    }).catch(console.error);

    // Mock facilities for the map
    setMockFacilities([
      { facility_id: 'FAC-NEPAL-KTM-HUB-01', name: 'Kathmandu Distribution Hub', type: 'DISTRIBUTION_CENTER', city: 'Kathmandu', country: 'Nepal', latitude: 27.7172, longitude: 85.3240, data_mode: 'SYNTHETIC' },
      { facility_id: 'FAC-INDIA-HYD-API-01', name: 'Hyderabad Cold-Chain Hub', type: 'COLD_CHAIN_HUB', city: 'Hyderabad', country: 'India', latitude: 17.3850, longitude: 78.4867, data_mode: 'SYNTHETIC' },
      { facility_id: 'FAC-INDIA-DEL-HUB-01', name: 'Delhi Transport Hub', type: 'TRANSPORT_HUB', city: 'Delhi', country: 'India', latitude: 28.7041, longitude: 77.1025, data_mode: 'SYNTHETIC' }
    ]);
  }, []);

  const startPipeline = async () => {
    if (!selectedScenario) return;
    setLoading(true);
    setPipeline(null);
    setContext(null);
    setAnimateProgress(0);
    try {
      const res = await axios.post(`${API_BASE}/scenarios/${selectedScenario}/activate`, {
        mode: 'SIMULATED'
      });
      setPipeline(res.data.pipeline);
    } catch (err) {
      console.error(err);
      message.error("Failed to start analysis");
    } finally {
      setLoading(false);
    }
  };

  const approveRecovery = async () => {
    if(!pipeline) return;
    try {
      const res = await axios.post(`${API_BASE}/pipeline/${pipeline.pipeline_id}/approve`);
      setPipeline(res.data);
    } catch (err) {
      console.error(err);
      message.error("Approval failed");
    }
  };

  const rejectRecovery = async () => {
    if(!pipeline) return;
    try {
      const res = await axios.post(`${API_BASE}/pipeline/${pipeline.pipeline_id}/reject`);
      setPipeline(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    let interval;
    if (pipeline && pipeline.status !== 'COMPLETED' && pipeline.status !== 'FAILED' && pipeline.status !== 'HUMAN_REJECTED' && pipeline.status !== 'PENDING_HUMAN_APPROVAL') {
      interval = setInterval(async () => {
        try {
          const res = await axios.get(`${API_BASE}/pipeline/${pipeline.pipeline_id}/context`);
          setContext(res.data);
          setPipeline(res.data.pipeline);
          
          if (res.data.pipeline.status === 'EXECUTING_SIMULATION') {
            setAnimateProgress(prev => {
                if (prev >= 1) return 1;
                return prev + 0.1;
            });
          }
        } catch (err) {
          console.error(err);
        }
      }, 1500);
    } else if (pipeline && !context) {
        // Fetch context once when paused
        axios.get(`${API_BASE}/pipeline/${pipeline.pipeline_id}/context`)
          .then(res => setContext(res.data))
          .catch(console.error);
    }
    return () => clearInterval(interval);
  }, [pipeline, context]);

  const stages = [
    { key: 'DISRUPTION_SENSING', title: 'SENSE', desc: 'Disruption Detected' },
    { key: 'IMPACT_ANALYSIS', title: 'UNDERSTAND', desc: 'Business Impact' },
    { key: 'SUPPLIER', title: 'SUPPLIER', desc: 'Alternatives' },
    { key: 'LOGISTICS', title: 'LOGISTICS', desc: 'Route Risks' },
    { key: 'INVENTORY', title: 'INVENTORY', desc: 'Optimization' },
    { key: 'PRODUCTION_PLANNING', title: 'PRODUCTION', desc: 'Capacity' },
    { key: 'SCENARIO_PLANNING', title: 'SCENARIOS', desc: 'Mitigation' },
    { key: 'GUARDIAN_VALIDATION', title: 'GUARDIAN', desc: 'Safety Gate' },
    { key: 'HUMAN', title: 'APPROVAL', desc: 'Human Authority' },
    { key: 'RECOVER', title: 'RECOVERY', desc: 'Execution' },
    { key: 'LEARN', title: 'LEARN', desc: 'Agent 9' },
    { key: 'REPORT', title: 'REPORT', desc: 'Agent 10' }
  ];

  const getCurrentStepIndex = () => {
      if (!pipeline) return 0;
      if (pipeline.current_stage === 'COMPLIANCE_GOVERNANCE') return 7;
      if (pipeline.current_stage === 'MEASURE' || pipeline.current_stage === 'ADAPT') return 10;
      
      const index = stages.findIndex(s => s.key === pipeline.current_stage);
      return index >= 0 ? index : 0;
  };

  const currentStep = getCurrentStepIndex();

  const routes = context && context.logistics ? context.logistics.transport_options.map(opt => ({
      route_id: opt.route_id,
      origin_facility_id: opt.mode === 'AIR' ? 'FAC-INDIA-HYD-API-01' : 'FAC-INDIA-DEL-HUB-01',
      destination_facility_id: 'FAC-NEPAL-KTM-HUB-01',
      transport_mode: opt.mode,
      status: opt.feasibility === 'FEASIBLE' ? 'FEASIBLE' : 'AT_RISK',
      recommended: opt.option_id === context.logistics.recommended_logistics_option
  })) : [];

  const disruptions = context && context.disruption ? [
      {
          event_id: context.disruption.event_id,
          title: context.disruption.title,
          event_type: context.disruption.event_type,
          location: { 
             latitude: context.disruption.location?.coordinates?.[1] || 27.717, 
             longitude: context.disruption.location?.coordinates?.[0] || 85.324
          }
      }
  ] : [];

  return (
    <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      <header style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ffffff', padding: '16px 24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', color: '#001529', fontWeight: 700 }}>RESILICHAIN</h1>
          <p style={{ margin: 0, color: '#595959', fontSize: '12px', fontWeight: 600, letterSpacing: '1px' }}>UNIFIED RESILIENCE COMMAND CENTER</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Select 
             value={selectedScenario} 
             onChange={setSelectedScenario} 
             style={{ width: 320 }}
             size="large"
             disabled={pipeline && pipeline.status !== 'COMPLETED' && pipeline.status !== 'FAILED'}
          >
              {scenarios.map(s => (
                  <Option key={s.scenario_id} value={s.scenario_id}>{s.scenario_name}</Option>
              ))}
          </Select>
          
          <Button 
            type="primary" 
            size="large" 
            icon={<PlayCircle size={20} />}
            onClick={startPipeline}
            loading={loading}
            disabled={pipeline && pipeline.status !== 'COMPLETED' && pipeline.status !== 'FAILED' && pipeline.status !== 'HUMAN_REJECTED'}
            style={{ background: '#1890ff', borderColor: '#1890ff', fontWeight: 600, boxShadow: '0 2px 4px rgba(24,144,255,0.3)' }}
          >
            RUN RESILIENCE ANALYSIS
          </Button>
        </div>
      </header>

      {selectedScenario === 'NEPAL_FLOOD_CRITICAL_VACCINE' && (
          <div style={{ background: '#001529', color: '#fff', padding: '12px 24px', borderRadius: '8px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                  <h3 style={{ margin: 0, color: '#1890ff', fontWeight: 700, fontSize: '14px' }}>DEMO MODE</h3>
                  <div style={{ fontSize: '18px', fontWeight: 600 }}>NEPAL FLOOD • CRITICAL VACCINE</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                  <Tag color="magenta" style={{ margin: 0, fontSize: '14px', padding: '4px 12px', fontWeight: 700 }}>SYNTHETIC ENTERPRISE SCENARIO</Tag>
              </div>
          </div>
      )}

      {pipeline && (
        <>
          <Card style={{ marginBottom: 24, borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} bodyStyle={{ padding: '24px' }}>
            <Steps current={currentStep} size="small" labelPlacement="vertical">
              {stages.map((stage, idx) => {
                  let status = 'wait';
                  if (idx < currentStep) status = 'finish';
                  if (idx === currentStep) status = 'process';
                  
                  if (stage.key === 'HUMAN' && pipeline.status === 'PENDING_HUMAN_APPROVAL') status = 'process';
                  if (stage.key === 'HUMAN' && pipeline.status === 'HUMAN_REJECTED') status = 'error';

                  return (
                      <Steps.Step 
                          key={stage.key} 
                          title={<span style={{ fontSize: '11px', fontWeight: 700 }}>{stage.title}</span>} 
                          description={<span style={{ fontSize: '10px' }}>{stage.desc}</span>}
                          status={status}
                      />
                  );
              })}
            </Steps>
          </Card>

          {currentStep >= 2 && context && context.inventory && (
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col span={4}>
                    <Card size="small" style={{ borderColor: '#ffccc7', background: '#fff2f0' }}>
                        <Statistic title="DISRUPTION" value={context.disruption?.title || 'Unknown'} valueStyle={{ fontSize: '16px', fontWeight: 600 }} />
                    </Card>
                </Col>
                <Col span={4}>
                    <Card size="small" style={{ borderColor: '#ffa39e' }}>
                        <Statistic title="HUMAN PRIORITY" value={context.inventory.human_priority} valueStyle={{ fontSize: '16px', color: '#cf1322', fontWeight: 700 }} />
                    </Card>
                </Col>
                <Col span={4}>
                    <Card size="small">
                        <Statistic title="PRODUCT" value={context.inventory.product_id} valueStyle={{ fontSize: '14px', fontWeight: 600 }} />
                    </Card>
                </Col>
                <Col span={4}>
                    <Card size="small" style={{ borderColor: '#ffe58f', background: '#fffbe6' }}>
                        <Statistic title="CURRENT COVERAGE" value={`${context.inventory.coverage_days} Days`} valueStyle={{ fontSize: '16px', color: '#d48806', fontWeight: 700 }} />
                    </Card>
                </Col>
                <Col span={4}>
                    <Card size="small">
                        <Statistic title="TARGET COVERAGE" value="14 Days" valueStyle={{ fontSize: '16px', color: '#389e0d', fontWeight: 700 }} />
                    </Card>
                </Col>
                <Col span={4}>
                    <Card size="small" style={{ borderColor: '#91d5ff', background: '#e6f7ff' }}>
                        <Statistic title="RECOVERY GAP" value={`${context.inventory.coverage_gap.toLocaleString()} Units`} valueStyle={{ fontSize: '16px', color: '#096dd9', fontWeight: 700 }} />
                    </Card>
                </Col>
            </Row>
          )}

          <Row gutter={[24, 24]}>
            <Col span={16}>
              <Card 
                  title={<><MapPin size={18} style={{marginRight:8, verticalAlign:'middle', color: '#1890ff'}}/> LOGISTICS ROUTE ANALYSIS</>} 
                  style={{ height: '100%', borderRadius: '8px' }}
                  bodyStyle={{ padding: 0, height: '400px' }}
              >
                <NetworkMap 
                    facilities={mockFacilities} 
                    disruptions={currentStep >= 1 ? disruptions : []} 
                    routes={currentStep >= 4 ? routes : []} 
                    shipments={pipeline.status === 'EXECUTING_SIMULATION' ? [{
                        shipment_id: 'SHP-SIM-01',
                        route_id: 'RT-IN-NP-AIR-01',
                        status: 'IN_TRANSIT (SIMULATED)',
                        progress: animateProgress
                    }] : []}
                />
              </Card>
            </Col>

            <Col span={8}>
              {currentStep >= 7 && context && context.guardian && (
                  <Card title={<><ShieldCheck size={18} style={{marginRight:8, verticalAlign:'middle', color: '#52c41a'}}/> GUARDIAN VALIDATION</>} style={{ marginBottom: 16, borderRadius: '8px', borderColor: '#b7eb8f', background: '#f6ffed' }}>
                      <div style={{ marginBottom: 12 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><span style={{ color: '#595959' }}>Entity Integrity</span>
                            {context.guardian.checks.find(c => c.check_name === 'Entity Integrity')?.result === 'PASS' ? <CheckCircle size={16} color="#52c41a" /> : <AlertTriangle size={16} color="#cf1322" />}
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><span style={{ color: '#595959' }}>Inventory Mathematics</span>
                            {context.guardian.checks.find(c => c.check_name === 'Inventory Math')?.result === 'PASS' ? <CheckCircle size={16} color="#52c41a" /> : <AlertTriangle size={16} color="#cf1322" />}
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><span style={{ color: '#595959' }}>Cold Chain Compliance</span>
                            {context.guardian.checks.find(c => c.check_name === 'Cold Chain')?.result === 'PASS' ? <CheckCircle size={16} color="#52c41a" /> : <AlertTriangle size={16} color="#cf1322" />}
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><span style={{ color: '#595959' }}>Provenance Confirmed</span>
                            {context.guardian.checks.find(c => c.check_name === 'Provenance')?.result === 'PASS' ? <CheckCircle size={16} color="#52c41a" /> : <AlertTriangle size={16} color="#cf1322" />}
                          </div>
                      </div>
                      <Divider style={{ margin: '12px 0' }} />
                      <div style={{ textAlign: 'center' }}>
                          <Tag color={context.guardian.validation_status === 'VALIDATED' ? 'success' : 'error'} style={{ fontSize: '14px', padding: '4px 12px', fontWeight: 700 }}>
                              {context.guardian.validation_status}
                          </Tag>
                      </div>
                  </Card>
              )}

              {currentStep >= 6 && context && context.inventory && context.logistics && (
                  <Card title={<><CheckCircle size={18} style={{marginRight:8, verticalAlign:'middle', color: '#1890ff'}}/> RECOMMENDED RECOVERY</>} style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                      <h3 style={{ margin: '0 0 8px 0', color: '#001529' }}>✈️ Expedited Cold-Chain {context.logistics.transport_options.find(o => o.option_id === context.logistics.recommended_logistics_option)?.mode || 'Freight'}</h3>
                      <p style={{ color: '#595959', fontSize: '13px', marginBottom: 16 }}>
                          India Hub → Kathmandu. Bypasses compromised road infrastructure. Maintains 2°C–8°C limit.
                      </p>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                          <div>
                              <div style={{ fontSize: '11px', color: '#8c8c8c', textTransform: 'uppercase' }}>Expected Recovery</div>
                              <div style={{ fontWeight: 600 }}>{context.inventory.recommended_transfer_plan?.total_quantity?.toLocaleString() || 0} units</div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: '11px', color: '#8c8c8c', textTransform: 'uppercase' }}>Confidence</div>
                              <div style={{ fontWeight: 600, color: '#52c41a' }}>94%</div>
                          </div>
                      </div>

                      <Divider style={{ margin: '12px 0' }} />

                      <div style={{ fontSize: '12px' }}>
                          <strong style={{ color: '#8c8c8c' }}>BACKUP OPTION:</strong> 🚌 Cold-Chain {context.logistics.transport_options.find(o => o.option_id !== context.logistics.recommended_logistics_option)?.mode || 'Road'} Route<br/>
                          <Tag color="orange" style={{ marginTop: 4 }}>INFEASIBLE: {context.logistics.transport_options.find(o => o.option_id !== context.logistics.recommended_logistics_option)?.reasons?.[0]?.replace(/_/g, ' ') || 'HIGH RISK'}</Tag>
                      </div>
                  </Card>
              )}
            </Col>
          </Row>

          {pipeline.status === 'PENDING_HUMAN_APPROVAL' && (
            <Card style={{ marginTop: 24, borderRadius: '8px', border: '2px solid #1890ff', textAlign: 'center', background: '#e6f7ff' }}>
                <h2 style={{ color: '#001529', margin: '0 0 8px 0' }}>HUMAN APPROVAL REQUIRED</h2>
                <p style={{ color: '#595959', marginBottom: 24, fontSize: '15px' }}>
                    <strong>AI recommends. Guardian validates. Human decides.</strong>
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
                    <Button type="primary" size="large" icon={<CheckCircle size={18} />} onClick={approveRecovery} style={{ background: '#52c41a', borderColor: '#52c41a', fontWeight: 600, padding: '0 32px' }}>
                        APPROVE RECOVERY
                    </Button>
                    <Button size="large" onClick={() => message.info('Modifications require revalidation.')} style={{ fontWeight: 600 }}>
                        MODIFY
                    </Button>
                    <Button size="large" danger onClick={rejectRecovery} style={{ fontWeight: 600 }}>
                        REJECT
                    </Button>
                </div>
            </Card>
          )}

          {pipeline.status === 'HUMAN_REJECTED' && (
              <Alert message="PIPELINE ABORTED" description="The human authority rejected the decision package." type="error" showIcon style={{ marginTop: 24 }} />
          )}

          {currentStep >= 9 && pipeline.status !== 'HUMAN_REJECTED' && (
              <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
                  <Col span={8}>
                      <Card title={<><Activity size={18} style={{marginRight:8, verticalAlign:'middle'}}/> SIMULATED RECOVERY</>} style={{ height: '100%', borderRadius: '8px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                              <span style={{ color: '#8c8c8c' }}>Mode:</span>
                              <Tag color="blue">SIMULATED</Tag>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                              <span style={{ color: '#8c8c8c' }}>Quantity:</span>
                              <strong>{context?.inventory?.recommended_transfer_plan?.total_quantity?.toLocaleString() || 60000} units</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                              <span style={{ color: '#8c8c8c' }}>Transport:</span>
                              <strong>{context?.logistics?.transport_options?.find(o => o.option_id === context?.logistics?.recommended_logistics_option)?.mode || 'AIR'}</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                              <span style={{ color: '#8c8c8c' }}>Status:</span>
                              <strong style={{ color: currentStep >= 10 ? '#52c41a' : '#1890ff' }}>
                                  {currentStep >= 10 ? 'COMPLETED' : 'IN PROGRESS'}
                              </strong>
                          </div>
                      </Card>
                  </Col>

                  <Col span={8}>
                      {currentStep >= 10 && context?.outcome && context?.learning && (
                          <Card title={<><RefreshCw size={18} style={{marginRight:8, verticalAlign:'middle'}}/> CONTINUOUS LEARNING</>} style={{ height: '100%', borderRadius: '8px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                                  <span style={{ color: '#8c8c8c' }}>Predicted Transit:</span>
                                  <strong>{context.outcome?.predicted_values?.transit_hours || 18}h</strong>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                                  <span style={{ color: '#8c8c8c' }}>Actual Transit:</span>
                                  <strong>{context.outcome?.actual_values?.transit_hours || 22}h</strong>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                                  <span style={{ color: '#8c8c8c' }}>Deviation:</span>
                                  <strong style={{ color: '#cf1322' }}>+{(context.outcome?.actual_values?.transit_hours || 22) - (context.outcome?.predicted_values?.transit_hours || 18)}h</strong>
                              </div>
                              <Divider style={{ margin: '12px 0' }} />
                              <div style={{ color: '#8c8c8c', fontSize: '12px', marginBottom: 4 }}>Learning Signal:</div>
                              <Tag>{context.learning.frequency}</Tag> <span style={{ fontSize: '12px', color: '#595959' }}>{context.learning.proposed_action}</span>
                          </Card>
                      )}
                  </Col>

                  <Col span={8}>
                      {currentStep >= 11 && (
                          <Card title={<><FileText size={18} style={{marginRight:8, verticalAlign:'middle'}}/> EXECUTIVE REPORTING</>} style={{ height: '100%', borderRadius: '8px', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                              <CheckCircle size={48} color="#52c41a" style={{ margin: '0 auto 16px auto' }} />
                              <h3 style={{ margin: '0 0 8px 0' }}>Analysis & Recovery Complete</h3>
                              <p style={{ color: '#8c8c8c', fontSize: '13px', marginBottom: 16 }}>Agent 10 has compiled the final audit trace and executive summary.</p>
                              <a href={`${API_BASE}/reports/${pipeline.executive_report_id || 'latest'}/pdf`} target="_blank" rel="noopener noreferrer">
                                  <Button type="primary" icon={<FileText size={16}/>}>
                                      GENERATE EXECUTIVE REPORT
                                  </Button>
                              </a>
                              <Divider style={{ margin: '16px 0' }} />
                              <div style={{ textAlign: 'left', fontSize: '12px' }}>
                                  <div style={{ color: '#8c8c8c', marginBottom: 4 }}>BLOCKCHAIN TRUST LAYER:</div>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                      <span>Status:</span>
                                      <strong style={{ color: context.guardian?.blockchain_audit_status === 'CONFIRMED' ? '#52c41a' : '#d48806' }}>
                                          {context.guardian?.blockchain_audit_status || 'BLOCKCHAIN_AUDIT_PENDING'}
                                      </strong>
                                  </div>
                                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                      <span>Hash:</span>
                                      <span style={{ fontFamily: 'monospace', color: '#595959' }}>{context.guardian?.decision_package_hash?.substring(0, 16)}...</span>
                                  </div>
                              </div>
                          </Card>
                      )}
                  </Col>
              </Row>
          )}

        </>
      )}

      <div style={{ textAlign: 'center', marginTop: '64px', color: '#bfbfbf', fontSize: '12px', letterSpacing: '1px' }}>
        <p>RESILICHAIN ENTERPRISE PROTOTYPE &bull; SYNTHETIC DATA MODE</p>
      </div>
    </div>
  );
};

export default ResiliChainCommandCenter;
