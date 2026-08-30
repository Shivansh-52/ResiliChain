import API_BASE from '../config';
import React, { useState, useEffect } from 'react';
import { Card, Typography, Row, Col, Tag, Button, Steps, Timeline, Tabs, Alert, Statistic, Spin, Divider } from 'antd';
import { DownloadOutlined, SafetyCertificateOutlined, WarningOutlined, ExperimentOutlined, UserOutlined, ClockCircleOutlined, LinkOutlined, FileTextOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title, Text, Paragraph } = Typography;
const { Step } = Steps;
const { TabPane } = Tabs;

const ExecutiveIntelligenceCenter = () => {
  const [report, setReport] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch Dashboard KPIs
      const dashRes = await axios.get(`${API_BASE}/reporting/dashboard`);
      setDashboard(dashRes.data);
      
      // Generate & fetch end-to-end report for a disruption (simulating EVT-001)
      const reportRes = await axios.post(`${API_BASE}/reporting/EVT-001/generate`);
      setReport(reportRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    // Simulated PDF Download
    window.alert("Downloading Executive Report PDF (v1.0)...");
  };

  if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}><Spin size="large" /><Title level={4}>Compiling Executive Intelligence...</Title></div>;

  return (
    <div style={{ padding: '24px', background: '#f5f7fa', minHeight: '100vh' }}>
      
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <Title level={2} style={{ margin: 0 }}>Agent 10: Executive Intelligence Center</Title>
              <Text type="secondary">End-to-End Resilience Reporting & Explainability</Text>
            </div>
            <div>
              <Button type="primary" icon={<DownloadOutlined />} onClick={handleDownloadPDF} style={{ marginRight: '8px' }}>
                Download PDF
              </Button>
              <Button icon={<FileTextOutlined />}>Export JSON</Button>
            </div>
          </div>
        </Col>

        {/* Dashboard KPIs */}
        <Col span={24}>
           <Card title="Global Resilience Overview">
              <Row gutter={16}>
                <Col span={3}><Statistic title="Active Disruptions" value={dashboard?.active_disruptions} /></Col>
                <Col span={4}><Statistic title="Exposed Facilities" value={dashboard?.potentially_exposed_facilities} /></Col>
                <Col span={4}><Statistic title="Critical Human Priority" value={dashboard?.critical_human_priority_events} valueStyle={{ color: '#cf1322' }} prefix={<WarningOutlined />} /></Col>
                <Col span={3}><Statistic title="Pending Decisions" value={dashboard?.pending_human_decisions} /></Col>
                <Col span={3}><Statistic title="Guardian Validations" value={dashboard?.guardian_validations} /></Col>
                <Col span={4}><Statistic title="Active Learning Signals" value={dashboard?.learning_signals} /></Col>
                <Col span={3}><Statistic title="Model Drifts" value={dashboard?.model_drift} valueStyle={{ color: '#fa8c16' }}/></Col>
              </Row>
           </Card>
        </Col>

        {/* Executive Story Mode & Deep Dive */}
        <Col span={24}>
          <Tabs defaultActiveKey="1" type="card" size="large">
            
            {/* Tab 1: Story Mode */}
            <TabPane tab="Executive Story Mode (Nepal Flood Demo)" key="1">
              <Card>
                <Title level={3}>CRITICAL VACCINE RECOVERY: {report?.disruption_event_id}</Title>
                <Alert message="DEMONSTRATION NOTE: REAL-WORLD EVENT vs SYNTHETIC ENTERPRISE" description="This report relies on a live external disruption signal (USGS), applied to a synthetic pharmaceutical network. If ResiliChain had been deployed, it could potentially have helped prioritize critical supplies and compare recovery options." type="info" showIcon style={{ marginBottom: 24 }} />
                
                <Steps direction="vertical" current={14} size="small">
                  <Step title="1. SENSE: What Happened?" description={<span><strong>Source:</strong> USGS (LIVE). <strong>Type:</strong> FLOOD. <strong>Affected:</strong> NEPAL-PLANT-1 (SYNTHETIC).</span>} />
                  <Step title="2. UNDERSTAND: Why does it matter?" description={
                    <div style={{ marginTop: 8 }}>
                       <Tag color="orange">BUSINESS IMPACT: {report?.impact_summary.business_impact}</Tag>
                       <Tag color="red">HUMAN PRIORITY: {report?.human_priority_summary.human_priority}</Tag>
                       <Paragraph type="secondary" style={{ marginTop: 4 }}>Because: {report?.human_priority_summary.reasons.join(', ')}</Paragraph>
                    </div>
                  } />
                  <Step title="3. RECOMMEND: What was suggested?" description={
                    <div style={{ marginTop: 8 }}>
                       <strong>Primary:</strong> {report?.recommendation_summary.primary_recommendation} <br/>
                       <strong>Why:</strong> {report?.recommendation_summary.why_selected} <br/>
                       <strong>Rejected Alternative:</strong> {report?.recommendation_summary.backup_option} ({report?.recommendation_summary.why_rejected})
                    </div>
                  } />
                  <Step title="4. VERIFY: Did it pass constraints?" description={
                    <div style={{ marginTop: 8 }}>
                       <Tag color="green">Logistics: {report?.logistics_summary.status}</Tag> 
                       <Tag color="green">Inventory Coverage: {report?.inventory_summary.current_coverage} &rarr; {report?.inventory_summary.target_coverage}</Tag>
                       <Tag color="green">Compliance: PASS</Tag>
                    </div>
                  } />
                  <Step title="5. APPROVE: Who decided?" description={
                    <div style={{ marginTop: 8 }}>
                       <Tag color="blue">Guardian: {report?.guardian_summary.status}</Tag> 
                       <Tag color="purple">Human: {report?.human_decision_summary.decision}</Tag>
                    </div>
                  } />
                  <Step title="6. MEASURE: What actually happened?" description={
                    <div style={{ marginTop: 8 }}>
                       <strong>Predicted:</strong> {report?.outcome_summary.predicted_transit} | <strong>Actual:</strong> {report?.outcome_summary.actual_transit} <br/>
                       <Tag color="volcano">Deviation: {report?.outcome_summary.deviation} ({report?.outcome_summary.status})</Tag>
                    </div>
                  } />
                  <Step title="7. ADAPT: What did we learn?" description={
                    <div style={{ marginTop: 8 }}>
                       <strong>Signal:</strong> {report?.learning_summary.learning_signal} <br/>
                       <strong>Root Cause:</strong> {report?.learning_summary.root_cause} <br/>
                       <Tag color="magenta">Proposal: {report?.learning_summary.proposed_improvement} (Safety Regression: {report?.learning_summary.safety_regression})</Tag> <br/>
                       <strong>Status:</strong> {report?.governance_summary.proposal_status} (Version: {report?.governance_summary.new_version})
                    </div>
                  } />
                </Steps>
              </Card>
            </TabPane>

            {/* Tab 2: Complete Timeline */}
            <TabPane tab="End-to-End Audit Timeline" key="2">
              <Card>
                <Timeline mode="left">
                  {report?.timeline.map((event, index) => (
                    <Timeline.Item key={index} label={new Date(event.timestamp).toLocaleString()} color={event.status === 'VALIDATED' || event.status === 'APPROVED' ? 'green' : 'blue'}>
                      <Text strong>{event.agent}: {event.action}</Text>
                      <br />
                      <Tag style={{ marginTop: '4px' }}>Provenance: {event.provenance}</Tag>
                      <Tag color="default">Status: {event.status}</Tag>
                    </Timeline.Item>
                  ))}
                </Timeline>
                <Divider />
                <Alert message="Blockchain Audit Status" description={report?.blockchain_audit.status} type="info" showIcon />
              </Card>
            </TabPane>

            {/* Tab 3: Data Provenance */}
            <TabPane tab="Data Provenance & Traceability" key="3">
              <Card>
                <Title level={4}>Data Modes Utilized</Title>
                <Paragraph>ResiliChain strictly segments operational data to prevent hallucination or misrepresentation.</Paragraph>
                <Row gutter={[16, 16]}>
                  {report?.provenance.map(mode => (
                    <Col span={4} key={mode}>
                       <Tag color="geekblue" style={{ fontSize: '14px', padding: '4px 12px' }}>{mode}</Tag>
                    </Col>
                  ))}
                </Row>
                <Divider />
                <Title level={4}>Source References</Title>
                <ul>
                  {report?.references.map((ref, i) => <li key={i}>{ref}</li>)}
                </ul>
              </Card>
            </TabPane>

          </Tabs>
        </Col>

      </Row>
    </div>
  );
};

export default ExecutiveIntelligenceCenter;
