import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Typography, Button, Spin, Alert, Row, Col, Progress, Tabs, Modal, Steps } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, AreaChart, Area } from 'recharts';
import { CheckCircleOutlined, SyncOutlined, CloseCircleOutlined, ExclamationCircleOutlined, DatabaseOutlined, HistoryOutlined, BlockOutlined, SafetyCertificateOutlined, ExperimentOutlined, UserOutlined, NodeIndexOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Step } = Steps;

const ContinuousLearningCenter = () => {
  const [signals, setSignals] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeProposal, setActiveProposal] = useState(null);

  useEffect(() => {
    fetchLearningData();
  }, []);

  const fetchLearningData = async () => {
    try {
      setLoading(true);
      const [sigRes, propRes] = await Promise.all([
        axios.get('http://localhost:3000/api/learning/signals'),
        axios.get('http://localhost:3000/api/learning/proposals')
      ]);
      setSignals(sigRes.data);
      setProposals(propRes.data);
    } catch (error) {
      console.error("Error fetching learning data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBacktest = async (proposalId) => {
    try {
      await axios.post(`http://localhost:3000/api/learning/proposals/${proposalId}/backtest`);
      fetchLearningData();
    } catch (e) { console.error(e); }
  };

  const handleApprove = async (proposalId) => {
    try {
      await axios.post(`http://localhost:3000/api/learning/proposals/${proposalId}/approve`);
      fetchLearningData();
      setActiveProposal(null);
    } catch (e) {
      Modal.error({ title: 'Approval Failed', content: e.response?.data?.error || 'Unknown error' });
    }
  };

  const handleRollback = async (proposalId) => {
    try {
      await axios.post(`http://localhost:3000/api/learning/proposals/${proposalId}/rollback`);
      fetchLearningData();
    } catch (e) { console.error(e); }
  };

  // Mock data for graphs
  const driftData = [
    { month: 'Jan', error: 4.1 }, { month: 'Feb', error: 4.8 }, { month: 'Mar', error: 6.2 }, { month: 'Apr', error: 8.5 }, { month: 'May', error: 12.4 }
  ];

  if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}><Spin size="large" /><Title level={4}>Loading Controlled Self-Healing Engine...</Title></div>;

  return (
    <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh' }}>
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <Title level={2} style={{ margin: 0 }}><SyncOutlined spin={false} /> Agent 9: Continuous Learning Engine</Title>
              <Text type="secondary">Controlled Self-Healing & Governance Boundary</Text>
            </div>
            <Tag color="cyan" style={{ padding: '4px 12px', fontSize: '14px' }}>STATUS: FROZEN / OBSERVATION MODE</Tag>
          </div>
        </Col>

        {/* Dashboard KPIs */}
        <Col span={6}>
          <Card>
             <Title level={4}>1.2M</Title>
             <Text type="secondary">Predictions Analyzed</Text>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
             <Title level={4}>94.2%</Title>
             <Text type="secondary">Prediction Accuracy</Text>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
             <Title level={4}>{signals.length}</Title>
             <Text type="secondary">Active Learning Signals</Text>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
             <Title level={4}>{proposals.filter(p => p.governance_status === 'PENDING_GOVERNANCE').length}</Title>
             <Text type="secondary">Pending Proposals</Text>
          </Card>
        </Col>

        <Col span={24}>
          <Tabs defaultActiveKey="1" type="card">
            
            {/* Learning Signals */}
            <TabPane tab={<span><NodeIndexOutlined /> Learning Signals</span>} key="1">
              <Card title="Detected Patterns & Root Causes" extra={<Button onClick={fetchLearningData}>Refresh</Button>}>
                <Table 
                  dataSource={signals} 
                  rowKey="learning_signal_id"
                  pagination={{ pageSize: 5 }}
                  columns={[
                    { title: 'Signal ID', dataIndex: 'learning_signal_id', key: 'id' },
                    { title: 'Type', dataIndex: 'signal_type', key: 'type', render: (t) => <Tag color="blue">{t}</Tag> },
                    { title: 'Frequency', dataIndex: 'frequency', key: 'freq', render: (f) => <Tag color={f === 'REPEATED_PATTERN' ? 'red' : 'orange'}>{f}</Tag> },
                    { title: 'Target Metric', dataIndex: 'affected_metric', key: 'metric' },
                    { title: 'Occurrences', dataIndex: 'occurrence_count', key: 'count' },
                    { title: 'Status', dataIndex: 'status', key: 'status' }
                  ]}
                />
              </Card>
            </TabPane>

            {/* Improvement Proposals */}
            <TabPane tab={<span><SafetyCertificateOutlined /> Improvement Proposals & Governance</span>} key="2">
              <Card title="Controlled Self-Healing Proposals">
                <Table 
                  dataSource={proposals} 
                  rowKey="proposal_id"
                  pagination={{ pageSize: 5 }}
                  columns={[
                    { title: 'Proposal', dataIndex: 'proposal_id', key: 'id' },
                    { title: 'Target Component', dataIndex: 'target_component', key: 'target', render: t => <Tag color="purple">{t}</Tag> },
                    { title: 'Type', dataIndex: 'proposal_type', key: 'type' },
                    { title: 'Safety Regression', dataIndex: 'safety_regression', key: 'safety', render: s => (
                        <Tag color={s === 'SAFETY_REGRESSION_DETECTED' ? 'red' : s === 'NONE_DETECTED' ? 'green' : 'default'}>{s}</Tag>
                    )},
                    { title: 'Status', dataIndex: 'governance_status', key: 'status', render: s => <Tag color={s === 'APPROVED' ? 'green' : s === 'REJECTED' ? 'red' : 'blue'}>{s}</Tag> },
                    { title: 'Action', key: 'action', render: (_, record) => (
                      <Button size="small" type="primary" onClick={() => setActiveProposal(record)}>Review & Govern</Button>
                    )}
                  ]}
                />
              </Card>
            </TabPane>

            {/* Drift Detection */}
            <TabPane tab={<span><ExperimentOutlined /> Model Drift Monitoring</span>} key="3">
              <Card title="Transit Time Prediction Error Drift (Historical)">
                <div style={{ width: '100%', height: 300 }}>
                  <ResponsiveContainer>
                    <AreaChart data={driftData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis label={{ value: 'Error %', angle: -90, position: 'insideLeft' }} />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="error" stroke="#ff4d4f" fill="#ffccc7" name="Prediction Error Drift" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <Alert message="MODEL_DRIFT_SIGNAL" description="Transit prediction errors have increased from 4.1% to 12.4% over 5 months. Re-calibration recommended." type="error" showIcon />
              </Card>
            </TabPane>
          </Tabs>
        </Col>
      </Row>

      {/* Governance Modal */}
      <Modal 
        title="Governance Review: Improvement Proposal" 
        visible={!!activeProposal} 
        onCancel={() => setActiveProposal(null)}
        width={800}
        footer={[
          <Button key="backtest" onClick={() => handleBacktest(activeProposal?.proposal_id)}>Run Backtest</Button>,
          <Button key="reject" danger onClick={() => handleRollback(activeProposal?.proposal_id)}>Reject / Rollback</Button>,
          <Button key="approve" type="primary" disabled={activeProposal?.safety_regression === 'SAFETY_REGRESSION_DETECTED' || activeProposal?.validation_status === 'DRAFT'} onClick={() => handleApprove(activeProposal?.proposal_id)}>Approve & Version Update</Button>
        ]}
      >
        {activeProposal && (
          <div>
            <Steps current={activeProposal.validation_status === 'DRAFT' ? 0 : activeProposal.validation_status === 'BACKTESTED' ? 1 : 2} style={{ marginBottom: 24 }}>
              <Step title="Draft" description="Proposal Created" />
              <Step title="Backtest" description={activeProposal.safety_regression} />
              <Step title="Governance" description={activeProposal.governance_status} />
            </Steps>
            
            <Paragraph><strong>Reason:</strong> {activeProposal.reason}</Paragraph>
            <Paragraph><strong>Expected Improvement:</strong> {activeProposal.expected_improvement}</Paragraph>
            
            <Row gutter={16}>
              <Col span={12}>
                <Card title="Current Configuration" size="small" style={{ background: '#fafafa' }}>
                  <pre>{JSON.stringify(activeProposal.current_configuration, null, 2)}</pre>
                </Card>
              </Col>
              <Col span={12}>
                <Card title="Proposed Configuration" size="small" style={{ background: '#e6f7ff' }}>
                  <pre>{JSON.stringify(activeProposal.proposed_configuration, null, 2)}</pre>
                </Card>
              </Col>
            </Row>

            {activeProposal.safety_regression === 'SAFETY_REGRESSION_DETECTED' && (
              <Alert style={{ marginTop: 16 }} type="error" showIcon message="SAFETY REGRESSION DETECTED" description="This proposal improves accuracy but causes an unacceptable increase in cold-chain violations. It cannot be approved." />
            )}
            
            {activeProposal.governance_status === 'APPROVED' && (
               <Alert style={{ marginTop: 16 }} type="success" showIcon message="VERSION DEPLOYED" description={`Version ${activeProposal.version} is now active. Previous version ${activeProposal.rollback_version} is available for rollback.`} />
            )}
          </div>
        )}
      </Modal>

    </div>
  );
};

export default ContinuousLearningCenter;
