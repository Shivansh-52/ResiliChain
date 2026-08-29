import React, { useState, useEffect } from 'react';
import { PlayCircle, CheckCircle, AlertTriangle, ShieldCheck, MapPin, Search, Package, TrendingUp, Anchor, Plane, Truck, Activity } from 'lucide-react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Button, Steps, Card, Row, Col, Alert, Spin, Result, Tag, Timeline } from 'antd';

// Custom icons
const createIcon = (color) => new L.Icon({
  iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const blueIcon = createIcon('blue');
const redIcon = createIcon('red');
const greenIcon = createIcon('green');

const ResiliChainCommandCenter = () => {
  const [pipeline, setPipeline] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mapCenter, setMapCenter] = useState([27.717, 85.324]); // Nepal
  const [animateProgress, setAnimateProgress] = useState(0);

  const startPipeline = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:3000/api/pipeline/run', {
        scenario: 'NEPAL_FLOOD_CRITICAL_VACCINE',
        mode: 'SIMULATED'
      });
      setPipeline(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const approveRecovery = async () => {
    if(!pipeline) return;
    try {
      const res = await axios.post(`http://localhost:3000/api/pipeline/${pipeline.pipeline_id}/approve`);
      setPipeline(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    let interval;
    if (pipeline && pipeline.status !== 'COMPLETED' && pipeline.status !== 'FAILED') {
      interval = setInterval(async () => {
        try {
          const res = await axios.get(`http://localhost:3000/api/pipeline/${pipeline.pipeline_id}`);
          setPipeline(res.data);
          
          if (res.data.status === 'EXECUTING_SIMULATION') {
            setAnimateProgress(prev => Math.min(prev + 0.05, 1));
          }
        } catch (err) {
          console.error(err);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [pipeline]);

  const stages = [
    'SENSE', 'UNDERSTAND', 'PLAN', 'RECOMMEND', 'LOGISTICS', 
    'INVENTORY', 'COMPLIANCE', 'GUARDIAN', 'HUMAN', 'RECOVER', 
    'MEASURE', 'LEARN', 'ADAPT', 'REPORT'
  ];

  const currentStep = pipeline ? stages.indexOf(pipeline.current_stage) : 0;

  // Synthetic Route coordinates (Frankfurt to Nepal)
  const routeCoords = [
    [50.0379, 8.5622], // FRA
    [27.7172, 85.3240] // KTM
  ];
  
  // Animate the plane along the route
  const planePosition = [
    routeCoords[0][0] + (routeCoords[1][0] - routeCoords[0][0]) * animateProgress,
    routeCoords[0][1] + (routeCoords[1][1] - routeCoords[0][1]) * animateProgress
  ];

  return (
    <div style={{ padding: '24px', background: '#f5f7fa', minHeight: '100vh' }}>
      <header style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '28px', color: '#1890ff' }}>RESILICHAIN</h1>
          <p style={{ margin: 0, color: '#595959' }}>AI-POWERED DISRUPTION-TO-RECOVERY RESILIENCE</p>
        </div>
        <div>
          <Button 
            type="primary" 
            size="large" 
            icon={<PlayCircle size={20} />}
            onClick={startPipeline}
            disabled={pipeline && pipeline.status !== 'COMPLETED' && pipeline.status !== 'FAILED'}
            style={{ marginRight: 8, background: '#ff4d4f', borderColor: '#ff4d4f' }}
          >
            {pipeline && pipeline.status !== 'COMPLETED' && pipeline.status !== 'FAILED' ? 'ANALYSIS IN PROGRESS' : 'RUN NEPAL FLOOD SCENARIO'}
          </Button>
        </div>
      </header>

      <Row gutter={[24, 24]}>
        
        {/* Global Network Map */}
        <Col span={24}>
          <Card title={<><MapPin size={18} style={{marginRight:8, verticalAlign:'middle'}}/> GLOBAL NETWORK MAP</>} extra={<Tag color="purple">SYNTHETIC PHARMACEUTICAL SUPPLY-CHAIN NETWORK</Tag>}>
            <div style={{ height: '400px', width: '100%' }}>
              <MapContainer center={mapCenter} zoom={3} style={{ height: '100%', width: '100%', borderRadius: '8px' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
                
                {/* Facilities */}
                <Marker position={[27.7172, 85.3240]} icon={redIcon}>
                  <Popup>
                    <strong>Nepal Plant 1 (API Manufacturing)</strong><br/>
                    <Tag color="red">EXPOSED TO FLOOD</Tag><br/>
                    <Tag>Data: SYNTHETIC</Tag>
                  </Popup>
                </Marker>
                
                <Marker position={[50.0379, 8.5622]} icon={blueIcon}>
                  <Popup>
                    <strong>Frankfurt Cold-Chain Hub</strong><br/>
                    <Tag color="green">SAFE INVENTORY SOURCE</Tag>
                  </Popup>
                </Marker>

                {pipeline && currentStep >= 4 && (
                  <Polyline positions={routeCoords} color="#1890ff" dashArray="5, 10" />
                )}

                {pipeline && pipeline.status === 'EXECUTING_SIMULATION' && (
                  <Marker position={planePosition} icon={createIcon('orange')}>
                     <Popup>✈️ <strong>Expedited Air Freight</strong></Popup>
                  </Marker>
                )}
              </MapContainer>
            </div>
            
            <div style={{ marginTop: 16 }}>
              <strong>LEGEND:</strong> 
              <span style={{ marginLeft: 16 }}>🔴 Exposed Facility</span>
              <span style={{ marginLeft: 16 }}>🔵 Cold-Chain Hub</span>
              <span style={{ marginLeft: 16 }}>✈️ Air Transport</span>
              <span style={{ marginLeft: 16 }}>-- Recommended Route</span>
            </div>
          </Card>
        </Col>

        {/* Resilience Progress */}
        {pipeline && (
          <Col span={24}>
            <Card title="RESILICHAIN DECISION CYCLE">
              <Steps current={currentStep} size="small" style={{ marginBottom: 24 }}>
                {stages.map(stage => <Steps.Step key={stage} title={stage} />)}
              </Steps>

              {pipeline.status === 'PENDING_HUMAN_APPROVAL' && (
                <Result
                  status="warning"
                  title="GUARDIAN VALIDATION COMPLETE"
                  subTitle="The decision package has been independently verified. Pending human authority for execution."
                  extra={[
                    <Button type="primary" key="approve" size="large" onClick={approveRecovery}>APPROVE RECOVERY</Button>,
                    <Button key="reject" size="large" danger>REJECT</Button>,
                    <Button key="modify" size="large">MODIFY & REVALIDATE</Button>
                  ]}
                />
              )}

              {pipeline.status === 'EXECUTING_SIMULATION' && (
                <Alert
                  message="SIMULATED EXECUTION"
                  description="NOT CONNECTED TO SAP/ERP WRITE APIs. This is a prototype simulation demonstrating the recovery trajectory."
                  type="info"
                  showIcon
                />
              )}
              
              {pipeline.status === 'COMPLETED' && (
                <Alert
                  message="PIPELINE COMPLETED"
                  description="Controlled self-healing activated. Executive report generated."
                  type="success"
                  showIcon
                />
              )}
            </Card>
          </Col>
        )}

      </Row>
      
      {/* Footer Branding */}
      <div style={{ textAlign: 'center', marginTop: '40px', color: '#8c8c8c' }}>
        <h2>"WE CANNOT PREVENT THE DISRUPTION. WE CAN REDUCE THE SUPPLY-CHAIN IMPACT IT CREATES."</h2>
      </div>
    </div>
  );
};

export default ResiliChainCommandCenter;
