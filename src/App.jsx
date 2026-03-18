import { useState, useMemo, useEffect, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Cell, ResponsiveContainer,
} from "recharts";

// ═══════════════════════════════════════════════════════════════
// DATA LAYER
// ═══════════════════════════════════════════════════════════════

const C = {
  bg: "#0d1117", card: "#161b22", border: "#21262d",
  cyan: "#00e5ff", red: "#ff4444", darkRed: "#d50000",
  green: "#00c853", amber: "#ff8f00", yellow: "#ffc107",
  purple: "#8b5cf6", blue: "#3b82f6", gray: "#6b7280",
  text: "#e6edf3", muted: "#8b949e",
};

const TT_STYLE = {
  backgroundColor: "#161b22", border: "1px solid #30363d",
  borderRadius: "8px", fontSize: "11px", color: "#e6edf3",
};

// ── Tab 1 ──
const IMPACT_CATEGORIES = [
  { name: "Trust Erosion", severity: 10, duration: "Extended", dimension: "Strategic", color: "#d50000" },
  { name: "Regulatory Compliance", severity: 9, duration: "Long-term", dimension: "Legal", color: "#ff4444" },
  { name: "Financial Loss", severity: 8, duration: "Immediate", dimension: "Financial", color: "#ff8f00" },
  { name: "Data Integrity", severity: 7, duration: "Medium-term", dimension: "Operational", color: "#ffc107" },
];

const RESILIENCE_STRATEGIES = [
  { name: "Board-level Resilience Oversight", rate: 78 },
  { name: "Geographic Redundancy", rate: 69 },
  { name: "Active-Active Configuration", rate: 65 },
  { name: "Database Clusters with Failover", rate: 72 },
  { name: "Circuit Breaker Patterns", rate: 58 },
  { name: "Bulkhead Isolation", rate: 61 },
  { name: "Asynchronous Processing", rate: 70 },
  { name: "Real-time Data Replication", rate: 64 },
  { name: "Point-in-Time Recovery", rate: 55 },
  { name: "Immutable Backups", rate: 38 },
];

const INITIAL_SERVICES = [
  { name: "Payment Gateway", status: "healthy", uptime: 99.99, lastIncident: "7d ago" },
  { name: "Auth Service", status: "healthy", uptime: 99.97, lastIncident: "14d ago" },
  { name: "Transaction Processor", status: "healthy", uptime: 99.95, lastIncident: "3d ago" },
  { name: "Account Management", status: "degraded", uptime: 99.82, lastIncident: "1h ago" },
  { name: "Customer Profiles", status: "healthy", uptime: 99.91, lastIncident: "5d ago" },
  { name: "Config Service", status: "healthy", uptime: 100.0, lastIncident: "Never" },
  { name: "Reporting Engine", status: "degraded", uptime: 98.7, lastIncident: "30m ago" },
  { name: "Analytics Platform", status: "healthy", uptime: 99.5, lastIncident: "10d ago" },
  { name: "BI Dashboard", status: "healthy", uptime: 99.3, lastIncident: "20d ago" },
  { name: "API Gateway", status: "healthy", uptime: 99.99, lastIncident: "21d ago" },
  { name: "Message Queue", status: "healthy", uptime: 99.96, lastIncident: "8d ago" },
  { name: "DB Cluster Primary", status: "healthy", uptime: 99.999, lastIncident: "30d ago" },
];

// ── Tab 2 ──
const FAILURE_SCENARIOS = [
  {
    id: "regional_outage", label: "Regional Outage", icon: "🌐", severity: "CRITICAL",
    affected: ["Load Balancer", "API Gateway", "Auth Service", "Payment Service"],
    tier: 1, detect: "15s", cb: "5s", failover: "45s", recovery: "2m", validate: "30s",
    logs: [
      { level: "CRITICAL", msg: "Regional health check failure detected — primary region unavailable" },
      { level: "CRITICAL", msg: "Circuit breakers OPEN on Load Balancer and API Gateway routes" },
      { level: "WARNING",  msg: "Traffic rerouting initiated to secondary region" },
      { level: "INFO",     msg: "Failover database promoted — replication lag: 2s" },
      { level: "INFO",     msg: "Secondary region serving traffic — validating end-to-end" },
    ],
  },
  {
    id: "database_failure", label: "Database Failure", icon: "🗄️", severity: "CRITICAL",
    affected: ["DB Primary", "Transaction Processor"],
    tier: 1, detect: "10s", cb: "3s", failover: "30s", recovery: "1m", validate: "20s",
    logs: [
      { level: "CRITICAL", msg: "DB Primary health check failed — connection timeout after 10s" },
      { level: "CRITICAL", msg: "Transaction Processor entering read-only mode" },
      { level: "WARNING",  msg: "Replica promotion sequence initiated" },
      { level: "INFO",     msg: "DB Replica promoted to primary — write traffic redirecting" },
      { level: "INFO",     msg: "Data integrity check complete — 0 transactions lost" },
    ],
  },
  {
    id: "ddos_attack", label: "DDoS Attack", icon: "⚡", severity: "CRITICAL",
    affected: ["API Gateway", "Load Balancer"],
    tier: 1, detect: "30s", cb: "10s", failover: "1m", recovery: "5m", validate: "1m",
    logs: [
      { level: "CRITICAL", msg: "Traffic anomaly: 15,000 req/s vs baseline 800 req/s on API Gateway" },
      { level: "CRITICAL", msg: "WAF rate limiting engaged — 12,400 requests/s blocked" },
      { level: "WARNING",  msg: "Cloud DDoS scrubbing centre activated (Shield Advanced)" },
      { level: "INFO",     msg: "Legitimate traffic restored via clean-pipe routing" },
      { level: "INFO",     msg: "Attack signature captured — WAF rules updated" },
    ],
  },
  {
    id: "ransomware", label: "Ransomware Event", icon: "🔐", severity: "CRITICAL",
    affected: ["DB Primary", "DB Replica", "Transaction Processor", "Payment Service"],
    tier: 1, detect: "5m", cb: "30s", failover: "10m", recovery: "2h", validate: "30m",
    logs: [
      { level: "CRITICAL", msg: "Anomalous file encryption activity detected on DB Primary" },
      { level: "CRITICAL", msg: "IMMEDIATE: Network quarantine applied to affected hosts" },
      { level: "WARNING",  msg: "CISO and incident response retainer engaged" },
      { level: "WARNING",  msg: "Immutable backup restoration initiated from S3 Object Lock" },
      { level: "INFO",     msg: "Clean environment provisioned — data integrity verified before cutover" },
    ],
  },
  {
    id: "network_partition", label: "Network Partition", icon: "🔌", severity: "WARNING",
    affected: ["Message Queue", "Transaction Processor", "Auth Service"],
    tier: 2, detect: "20s", cb: "5s", failover: "1m", recovery: "10m", validate: "2m",
    logs: [
      { level: "WARNING",  msg: "Service mesh health checks failing — partition detected between zones A and B" },
      { level: "WARNING",  msg: "Circuit breakers opening on Auth→Payment and MQ→TxProc routes" },
      { level: "INFO",     msg: "Non-critical async operations queued for deferred processing" },
      { level: "INFO",     msg: "Network connectivity restored — processing queued messages" },
      { level: "INFO",     msg: "Reconciliation complete — no state divergence detected" },
    ],
  },
  {
    id: "cert_expiry", label: "Certificate Expiry", icon: "📜", severity: "WARNING",
    affected: ["Auth Service", "API Gateway"],
    tier: 2, detect: "1m", cb: "10s", failover: "5m", recovery: "15m", validate: "5m",
    logs: [
      { level: "WARNING",  msg: "TLS certificate expired on Auth Service — handshake failures spiking" },
      { level: "WARNING",  msg: "Auth failures cascading to API Gateway — 401 error rate: 94%" },
      { level: "INFO",     msg: "Emergency cert issuance via ACM in progress" },
      { level: "INFO",     msg: "New certificate deployed to Auth Service and API Gateway" },
      { level: "INFO",     msg: "mTLS handshakes verified across all service-to-service routes" },
    ],
  },
  {
    id: "third_party_down", label: "Third-Party API Down", icon: "🔗", severity: "WARNING",
    affected: ["Payment Service"],
    tier: 2, detect: "30s", cb: "10s", failover: "2m", recovery: "30m", validate: "5m",
    logs: [
      { level: "WARNING",  msg: "Primary payment processor Stripe returning 503 — circuit breaker OPEN" },
      { level: "WARNING",  msg: "Queuing new payment requests for deferred processing" },
      { level: "INFO",     msg: "Fallback payment processor (Braintree) activated — routing updated" },
      { level: "INFO",     msg: "Primary processor restored — gradual traffic shift initiated" },
      { level: "INFO",     msg: "Transaction reconciliation complete across both processors" },
    ],
  },
  {
    id: "power_loss", label: "DC Power Loss", icon: "🔋", severity: "CRITICAL",
    affected: ["Load Balancer", "API Gateway", "Auth Service", "Payment Service", "Account Service", "DB Primary"],
    tier: 1, detect: "5s", cb: "3s", failover: "30s", recovery: "5m", validate: "2m",
    logs: [
      { level: "CRITICAL", msg: "Data center power failure — Tier 1 AZ us-east-1a unavailable" },
      { level: "CRITICAL", msg: "UPS engaged — initiating controlled failover before battery depletion" },
      { level: "WARNING",  msg: "Cross-region failover activated — DR site us-west-2 taking traffic" },
      { level: "INFO",     msg: "All Tier 1 services restored in DR region — MTTR: 4m 22s" },
      { level: "INFO",     msg: "Post-incident data sync initiated — primary region recovery in progress" },
    ],
  },
];

// Architecture diagram nodes (cx, cy = center positions)
const DIAG_NODES = [
  { id: "Users",                cx: 230, cy: 30,  w: 80,  h: 26, type: "external" },
  { id: "Load Balancer",        cx: 230, cy: 90,  w: 120, h: 26, type: "infra" },
  { id: "API Gateway",          cx: 230, cy: 160, w: 110, h: 26, type: "service" },
  { id: "Auth Service",         cx: 75,  cy: 240, w: 110, h: 26, type: "service" },
  { id: "Payment Service",      cx: 230, cy: 240, w: 120, h: 26, type: "service" },
  { id: "Account Service",      cx: 385, cy: 240, w: 120, h: 26, type: "service" },
  { id: "Message Queue",        cx: 110, cy: 325, w: 110, h: 26, type: "infra" },
  { id: "Transaction Processor",cx: 340, cy: 325, w: 140, h: 26, type: "service" },
  { id: "DB Primary",           cx: 75,  cy: 405, w: 100, h: 26, type: "db" },
  { id: "DB Replica",           cx: 230, cy: 405, w: 100, h: 26, type: "db" },
  { id: "Cross-Region DB",      cx: 385, cy: 405, w: 115, h: 26, type: "db" },
  { id: "Monitoring",           cx: 230, cy: 480, w: 130, h: 26, type: "monitoring" },
];

const DIAG_EDGES = [
  ["Users", "Load Balancer"],
  ["Load Balancer", "API Gateway"],
  ["API Gateway", "Auth Service"],
  ["API Gateway", "Payment Service"],
  ["API Gateway", "Account Service"],
  ["Payment Service", "Message Queue"],
  ["Message Queue", "Transaction Processor"],
  ["Transaction Processor", "DB Replica"],
  ["DB Primary", "DB Replica"],
  ["DB Replica", "Cross-Region DB"],
  ["DB Replica", "Monitoring"],
];

// ── Tab 3 ──
const ALL_TIER_SYSTEMS = [
  // Tier 1
  { id: "core_tx",     tier: 1, name: "Core Transaction Processing", impact: "CRITICAL", defRTO: 30,  defRPO: 5,   rtoMin: 5,   rtoMax: 300,  rpoMin: 0,  rpoMax: 60,  benchRTO: 60,  benchRPO: 15,  freq: "Weekly" },
  { id: "payment_gw",  tier: 1, name: "Payment Gateway",             impact: "CRITICAL", defRTO: 15,  defRPO: 0,   rtoMin: 5,   rtoMax: 300,  rpoMin: 0,  rpoMax: 60,  benchRTO: 30,  benchRPO: 5,   freq: "Weekly" },
  { id: "auth_svc",    tier: 1, name: "Authentication Services",     impact: "CRITICAL", defRTO: 20,  defRPO: 10,  rtoMin: 5,   rtoMax: 300,  rpoMin: 0,  rpoMax: 60,  benchRTO: 60,  benchRPO: 10,  freq: "Weekly" },
  // Tier 2
  { id: "acct_mgmt",   tier: 2, name: "Account Management",          impact: "HIGH",     defRTO: 15,  defRPO: 5,   rtoMin: 5,   rtoMax: 240,  rpoMin: 1,  rpoMax: 30,  benchRTO: 30,  benchRPO: 10,  freq: "Monthly" },
  { id: "cust_prof",   tier: 2, name: "Customer Profiles",           impact: "HIGH",     defRTO: 30,  defRPO: 15,  rtoMin: 5,   rtoMax: 240,  rpoMin: 1,  rpoMax: 30,  benchRTO: 60,  benchRPO: 15,  freq: "Monthly" },
  { id: "config_svc",  tier: 2, name: "Configuration Services",      impact: "HIGH",     defRTO: 20,  defRPO: 10,  rtoMin: 5,   rtoMax: 240,  rpoMin: 1,  rpoMax: 30,  benchRTO: 60,  benchRPO: 15,  freq: "Monthly" },
  // Tier 3
  { id: "reporting",   tier: 3, name: "Reporting Systems",           impact: "MEDIUM",   defRTO: 120, defRPO: 60,  rtoMin: 60,  rtoMax: 4320, rpoMin: 15, rpoMax: 1440, benchRTO: 240, benchRPO: 120, freq: "Quarterly" },
  { id: "analytics",   tier: 3, name: "Analytics Platforms",         impact: "MEDIUM",   defRTO: 240, defRPO: 120, rtoMin: 60,  rtoMax: 4320, rpoMin: 15, rpoMax: 1440, benchRTO: 480, benchRPO: 240, freq: "Quarterly" },
  { id: "bi_dash",     tier: 3, name: "Business Intelligence",       impact: "LOW",      defRTO: 480, defRPO: 240, rtoMin: 60,  rtoMax: 4320, rpoMin: 15, rpoMax: 1440, benchRTO: 720, benchRPO: 360, freq: "Quarterly" },
];

// ── Tab 4 ──
const ARCH_PATTERNS = [
  {
    id: "microservices", name: "Microservices", icon: "🔲", color: "#00e5ff",
    features: [
      { name: "Fault Containment",     benefit: "High",      complexity: "Medium", maturity: "High",   regulatory: "Medium" },
      { name: "Independent Scaling",   benefit: "High",      complexity: "Medium", maturity: "High",   regulatory: "Low" },
      { name: "Partial Deployment",    benefit: "Very High", complexity: "Medium", maturity: "Medium", regulatory: "Medium" },
      { name: "Independent Recovery",  benefit: "Very High", complexity: "High",   maturity: "High",   regulatory: "High" },
    ],
    recommends: ["rto_1min", "traffic_spikes", "globally_dist"],
    rationale: "Microservices enable fault isolation through bulkhead patterns, preventing cascade failures. The paper highlights independent recovery capabilities as critical for achieving sub-minute RTO targets in payment systems.",
  },
  {
    id: "event_driven", name: "Event-Driven", icon: "⚡", color: "#8b5cf6",
    features: [
      { name: "Audit Trail",          benefit: "High",      complexity: "Medium",    maturity: "High",   regulatory: "Very High" },
      { name: "Replay Capabilities",  benefit: "Very High", complexity: "High",      maturity: "Medium", regulatory: "High" },
      { name: "Eventual Consistency", benefit: "High",      complexity: "Very High", maturity: "Medium", regulatory: "Medium" },
    ],
    recommends: ["pci_dss", "audit_trails", "legacy_int"],
    rationale: "Event-driven architecture provides immutable audit logs critical for PCI DSS and EBA compliance. The paper's Section 4.3 notes event replay capabilities reduce RPO to near-zero for regulated transaction data.",
  },
  {
    id: "multi_region", name: "Multi-Region", icon: "🌍", color: "#10b981",
    features: [
      { name: "Disaster Protection", benefit: "Very High", complexity: "High", maturity: "High", regulatory: "Very High" },
    ],
    recommends: ["rto_1min", "globally_dist", "pci_dss"],
    rationale: "Multi-region active-active deployment is the paper's highest-recommended pattern for regulatory-compliant RTO targets. Geographic distribution satisfies EBA ICT risk management requirements for critical fintech infrastructure.",
  },
];

const PATTERN_REQS = [
  { id: "rto_1min",      label: "Need <1 min RTO" },
  { id: "pci_dss",       label: "Must meet PCI DSS" },
  { id: "globally_dist", label: "Globally distributed users" },
  { id: "budget",        label: "Budget-constrained" },
  { id: "legacy_int",    label: "Legacy systems to integrate" },
  { id: "audit_trails",  label: "Audit trails for compliance" },
  { id: "traffic_spikes",label: "Unpredictable traffic spikes" },
];

// Bar chart data for Tab 4 (complexity & regulatory per feature)
const PATTERN_CHART_DATA = [
  { feature: "Fault Contain.",    msComplexity: 3, msRegulatory: 3, edComplexity: 0, edRegulatory: 0, mrComplexity: 0, mrRegulatory: 0 },
  { feature: "Indep. Scaling",    msComplexity: 3, msRegulatory: 1, edComplexity: 0, edRegulatory: 0, mrComplexity: 0, mrRegulatory: 0 },
  { feature: "Partial Deploy",    msComplexity: 3, msRegulatory: 3, edComplexity: 0, edRegulatory: 0, mrComplexity: 0, mrRegulatory: 0 },
  { feature: "Indep. Recovery",   msComplexity: 4, msRegulatory: 4, edComplexity: 0, edRegulatory: 0, mrComplexity: 0, mrRegulatory: 0 },
  { feature: "Audit Trail",       msComplexity: 0, msRegulatory: 0, edComplexity: 3, edRegulatory: 5, mrComplexity: 0, mrRegulatory: 0 },
  { feature: "Replay Cap.",       msComplexity: 0, msRegulatory: 0, edComplexity: 4, edRegulatory: 4, mrComplexity: 0, mrRegulatory: 0 },
  { feature: "Evnt. Consistency", msComplexity: 0, msRegulatory: 0, edComplexity: 5, edRegulatory: 3, mrComplexity: 0, mrRegulatory: 0 },
  { feature: "Disaster Protect.", msComplexity: 0, msRegulatory: 0, edComplexity: 0, edRegulatory: 0, mrComplexity: 4, mrRegulatory: 5 },
];

// ── Tab 5 ──
const INCIDENT_TYPES = ["Regional Outage", "Cyberattack / Ransomware", "Data Breach", "Third-Party Failure", "Natural Disaster"];

const INCIDENT_TEMPLATES = {
  "Regional Outage": {
    customer: "We are experiencing a service disruption affecting [REGION]. Our teams have activated failover procedures and anticipate restoration within [ETA]. Your data is secure and transactions processed before the incident are unaffected. We will provide updates every 30 minutes.",
    escalation: ["Activate DR Runbook #1 — Regional Outage", "Notify on-call SRE team (PagerDuty P1)", "Engage cloud provider critical support", "Update public status page immediately", "Escalate to VP Engineering if >15 min duration", "Prepare regulatory notification if >4 hrs"],
    regulatory: ["EBA ICT Major Incident Report — within 4 hours", "FSB Cyber Incident Framework notification", "PCI DSS incident log entry and QSA notification"],
    timeline: "Initial notification: <15 min  |  Status updates: every 30 min  |  Resolution report: within 24 hours",
    escalationPath: [
      { role: "L1 Engineer", threshold: "Immediate", color: "#00e5ff" },
      { role: "L2 Lead", threshold: ">5 min", color: "#00c853" },
      { role: "VP Engineering", threshold: ">15 min", color: "#ffc107" },
      { role: "CISO", threshold: ">30 min", color: "#ff8f00" },
      { role: "CEO", threshold: ">60 min", color: "#ff4444" },
      { role: "Board", threshold: ">4 hrs", color: "#d50000" },
      { role: "Regulator", threshold: "Major incident", color: "#8b5cf6" },
    ],
  },
  "Cyberattack / Ransomware": {
    customer: "We are aware of a security incident affecting our systems. We have isolated affected components and engaged our incident response team. No customer data has been confirmed compromised at this time. Updates will follow every 30 minutes.",
    escalation: ["Isolate affected systems immediately — do not attempt decryption", "Engage CISO and security IR team", "Preserve forensic evidence (do not power off)", "Notify CEO within 30 minutes", "Activate immutable backup restoration", "Engage law enforcement and IR retainer"],
    regulatory: ["EBA Major Incident Report — within 2 hours", "GDPR Art. 33 breach notification — within 72 hours", "PCI DSS: notify acquiring bank and card brands", "OCC notification if chartered bank involved"],
    timeline: "Initial notification: <30 min  |  Regulatory: <2 hours  |  Customer notification: <4 hours",
    escalationPath: [
      { role: "L1 Engineer", threshold: "Immediate", color: "#00e5ff" },
      { role: "CISO", threshold: "<15 min", color: "#ff4444" },
      { role: "CEO", threshold: "<30 min", color: "#d50000" },
      { role: "Board", threshold: "<1 hr", color: "#d50000" },
      { role: "Legal Counsel", threshold: "<2 hrs", color: "#8b5cf6" },
      { role: "Regulator", threshold: "<4 hrs", color: "#8b5cf6" },
      { role: "Law Enforcement", threshold: "If warranted", color: "#6b7280" },
    ],
  },
  "Data Breach": {
    customer: "We have detected unauthorised access to systems that may contain customer data. We are conducting a full investigation. Affected customers will be notified individually. We recommend monitoring accounts for unusual activity.",
    escalation: ["Activate incident response plan — scope data exposure", "Engage DPO (Data Protection Officer) immediately", "Preserve all logs and evidence", "Legal team notification", "Board-level briefing within 2 hours", "Prepare GDPR Art. 33 notification"],
    regulatory: ["GDPR Art. 33/34: supervisory authority within 72 hours", "PCI DSS: notify card brands within 24 hours", "EBA Material Incident Report", "State AG notification (if US data subjects impacted)"],
    timeline: "Containment: <1 hour  |  Regulatory notification: 72 hours  |  Customer notification: per scope",
    escalationPath: [
      { role: "L1 Engineer", threshold: "Immediate", color: "#00e5ff" },
      { role: "L2 Lead", threshold: ">5 min", color: "#00c853" },
      { role: "DPO", threshold: "<30 min", color: "#ff8f00" },
      { role: "CISO", threshold: "<30 min", color: "#ff4444" },
      { role: "Legal Counsel", threshold: "<1 hr", color: "#8b5cf6" },
      { role: "CEO / Board", threshold: "<2 hrs", color: "#d50000" },
      { role: "Regulator", threshold: "72 hrs max", color: "#8b5cf6" },
    ],
  },
  "Third-Party Failure": {
    customer: "A third-party service provider is experiencing disruption affecting [FEATURE]. We have activated fallback processing. Some transactions may experience delays of up to [ETA]. No data has been lost.",
    escalation: ["Contact third-party vendor P1 support immediately", "Activate fallback payment processor / secondary vendor", "Assess service impact scope and affected customers", "Notify product and customer success teams", "Update SLA breach tracker"],
    regulatory: ["Document third-party ICT incident per EBA guidelines", "Review vendor SLA compliance breach", "Update third-party risk register with incident details"],
    timeline: "Fallback activation: <5 min  |  Vendor contact: <15 min  |  Customer update: <30 min",
    escalationPath: [
      { role: "L1 Engineer", threshold: "Immediate", color: "#00e5ff" },
      { role: "L2 Lead", threshold: ">5 min", color: "#00c853" },
      { role: "Vendor P1 Mgr", threshold: "<15 min", color: "#ffc107" },
      { role: "VP Engineering", threshold: ">30 min", color: "#ff8f00" },
      { role: "Vendor Exec", threshold: ">1 hr", color: "#ff4444" },
      { role: "Legal / Procurement", threshold: "SLA breach", color: "#8b5cf6" },
    ],
  },
  "Natural Disaster": {
    customer: "Due to a natural disaster affecting our [LOCATION] data center, services are being served from our disaster recovery site. All data is secure. Response times may be slightly elevated during the transition period.",
    escalation: ["Staff safety check — account for all personnel first", "Activate geographic failover to DR site", "Engage BCP team and executive leadership", "Contact all critical vendors", "Notify regulatory bodies proactively"],
    regulatory: ["EBA ICT Risk Management notification", "BCP activation report filed with regulator", "Operational resilience post-recovery assessment"],
    timeline: "Failover: <5 min  |  Staff safety check: immediate  |  Regulatory notification: within 4 hours",
    escalationPath: [
      { role: "L1 Engineer", threshold: "Immediate", color: "#00e5ff" },
      { role: "BCP Manager", threshold: "<5 min", color: "#ffc107" },
      { role: "VP Engineering", threshold: "<15 min", color: "#ff8f00" },
      { role: "CEO", threshold: "<30 min", color: "#ff4444" },
      { role: "Board", threshold: "<1 hr", color: "#d50000" },
      { role: "Regulator", threshold: "<4 hrs", color: "#8b5cf6" },
    ],
  },
};

const RUNBOOKS = [
  {
    id: "regional_outage", name: "Regional Outage Runbook", type: "Regional Outage",
    lastTested: "2025-01-15", status: "Current",
    steps: [
      { phase: "1 · Detect",        action: "Automated alerts fire from CloudWatch/Azure Monitor. Confirm via multi-region health checks. Verify circuit breakers have opened on affected routes." },
      { phase: "2 · Isolate",       action: "Remove affected region from load balancer pool. Drain connections gracefully (30s timeout). Update DNS failover policy to exclude degraded zone." },
      { phase: "3 · Failover",      action: "Promote standby region to active. Confirm DB replica replication lag <5s. Re-route all traffic through healthy CDN edge nodes." },
      { phase: "4 · Recover",       action: "Begin in-parallel recovery of failed region. Restore from latest snapshot if required. Run data reconciliation to confirm cross-region consistency." },
      { phase: "5 · Validate",      action: "Execute synthetic transactions end-to-end. Confirm payment processing success rate ≥99.9%. Document MTTR and open post-mortem template." },
    ],
  },
  {
    id: "database_failure", name: "Database Failure Runbook", type: "Database Failure",
    lastTested: "2025-02-01", status: "Current",
    steps: [
      { phase: "1 · Detect",        action: "DB health check fails. Connection pool exhaustion alerts triggered. Confirm primary DB unresponsive via direct probe from two independent monitors." },
      { phase: "2 · Isolate",       action: "Halt all writes to failed primary. Redirect read traffic to replica. Enable write-ahead log (WAL) shipping to replica immediately." },
      { phase: "3 · Failover",      action: "Promote replica to primary. Update all connection strings via config service. Verify replication lag <10s before promotion." },
      { phase: "4 · Recover",       action: "Restore failed primary from backup. Run PITR (Point-in-Time Recovery) if any data loss detected. Reconcile transaction log." },
      { phase: "5 · Validate",      action: "Run ACID property verification. Execute full transactional smoke test suite. Confirm zero data loss or corruption before re-enabling operations." },
    ],
  },
  {
    id: "ddos_attack", name: "DDoS Attack Runbook", type: "DDoS Attack",
    lastTested: "2024-12-10", status: "Needs Review",
    steps: [
      { phase: "1 · Detect",        action: "WAF and DDoS protection alerts trigger. Traffic anomaly: >10x baseline request rate. Identify attack vector, protocol, and source IP ranges." },
      { phase: "2 · Isolate",       action: "Engage cloud DDoS protection (Shield Advanced / Azure DDoS). Apply rate limiting at API Gateway. Geo-block attack origin if applicable." },
      { phase: "3 · Failover",      action: "Scale out API Gateway and CDN edge capacity. Enable traffic scrubbing via clean-pipe routing. Route legitimate traffic around saturated endpoints." },
      { phase: "4 · Recover",       action: "Gradually re-allow blocked IPs post-verification. Monitor for attack pattern evolution. Update WAF rules based on captured attack signature." },
      { phase: "5 · Validate",      action: "Confirm service restored to normal performance SLOs. Verify WAF false-positive rate is acceptable. Test all customer journeys end-to-end." },
    ],
  },
  {
    id: "ransomware", name: "Ransomware Response Runbook", type: "Ransomware Event",
    lastTested: "2024-11-20", status: "Needs Review",
    steps: [
      { phase: "1 · Detect",        action: "EDR/SIEM alerts on anomalous file encryption. Unusual file system changes detected. Isolate immediately — DO NOT attempt decryption before forensics." },
      { phase: "2 · Isolate",       action: "Network quarantine all affected hosts. Preserve forensic images before any remediation. Engage contracted IR firm and law enforcement." },
      { phase: "3 · Failover",      action: "Activate immutable backup restoration (S3 Object Lock / Azure Blob immutable). Provision clean infrastructure in isolated environment." },
      { phase: "4 · Recover",       action: "Restore in isolated environment first with EDR monitoring active. Validate data integrity. Gradually reintroduce with enhanced monitoring." },
      { phase: "5 · Validate",      action: "Complete forensic analysis before declaring recovery. Verify zero persistence mechanisms remain. Obtain CISO sign-off before full production cutover." },
    ],
  },
  {
    id: "network_partition", name: "Network Partition Runbook", type: "Network Partition",
    lastTested: "2025-01-28", status: "Current",
    steps: [
      { phase: "1 · Detect",        action: "Service mesh health checks fail between partitioned segments. Distributed tracing shows timeout chains. Circuit breakers open on affected inter-service calls." },
      { phase: "2 · Isolate",       action: "Identify partition boundary via network topology map. Enable async processing for cross-partition calls. Queue non-critical operations." },
      { phase: "3 · Failover",      action: "Route critical path through alternative network segments. Disable non-essential inter-service communication. Apply bulkhead isolation." },
      { phase: "4 · Recover",       action: "Repair network connectivity. Process queued messages in strict order. Reconcile any divergent state that occurred during partition window." },
      { phase: "5 · Validate",      action: "Verify message ordering and exactly-once delivery guarantees. Check for data conflicts from divergent operations. Resume normal synchronous patterns." },
    ],
  },
  {
    id: "cert_expiry", name: "Certificate Expiry Runbook", type: "Certificate Expiry",
    lastTested: "2025-02-14", status: "Current",
    steps: [
      { phase: "1 · Detect",        action: "Certificate monitoring alerts on expiry <30 days, or auth failures spike. Identify all services using the expiring certificate." },
      { phase: "2 · Isolate",       action: "Route traffic away from services with invalid certs. Temporarily suppress external-facing auth on affected endpoints." },
      { phase: "3 · Failover",      action: "Issue emergency certificate via ACM / Let's Encrypt. Deploy to all affected services. Update certificate in Vault / Key Vault secrets." },
      { phase: "4 · Recover",       action: "Rotate all affected service secrets. Update cert rotation policy and CMDB. Verify certificate chain completeness." },
      { phase: "5 · Validate",      action: "Test TLS handshake for all affected endpoints. Verify mTLS between all services. Confirm no cert pinning failures in mobile clients." },
    ],
  },
  {
    id: "third_party_down", name: "Third-Party API Runbook", type: "Third-Party API Down",
    lastTested: "2024-10-05", status: "Outdated",
    steps: [
      { phase: "1 · Detect",        action: "Circuit breaker opens on third-party payment processor calls. Error rate >5% triggers alert. Confirm outage via provider status page and direct probe." },
      { phase: "2 · Isolate",       action: "Stop retrying failed requests (respect circuit breaker state). Queue transactions for later processing. Notify all affected customer-facing teams." },
      { phase: "3 · Failover",      action: "Activate secondary payment processor. Update routing rules in payment service config. Verify secondary provider API credentials are current and functional." },
      { phase: "4 · Recover",       action: "Process queued transactions via secondary. Reconcile IDs across providers. Resume primary provider gradually with traffic shadowing." },
      { phase: "5 · Validate",      action: "Verify no double-processing of queued transactions. Confirm settlement reports balance across providers. Record SLA breach in vendor management system." },
    ],
  },
  {
    id: "power_loss", name: "Data Center Power Loss Runbook", type: "Data Center Power Loss",
    lastTested: "2024-09-30", status: "Outdated",
    steps: [
      { phase: "1 · Detect",        action: "Data center loses heartbeat. UPS and generator alerts from facility management. Cloud provider AZ availability alerts confirmed." },
      { phase: "2 · Isolate",       action: "Confirm AZ/DC scope of power outage. Remove affected AZ from all load balancer pools. Prevent new connection establishment to affected zone." },
      { phase: "3 · Failover",      action: "Activate cross-region DR site. Promote standby databases in unaffected regions. Re-issue DNS records to DR site within TTL window." },
      { phase: "4 · Recover",       action: "Wait for confirmed power restoration from facility. Restart services in correct dependency order. Run data sync to reconcile any gaps." },
      { phase: "5 · Validate",      action: "Full end-to-end smoke test suite. Verify data consistency across all stores. Confirm all monitoring and alerting is fully re-established." },
    ],
  },
];

const COMPLIANCE_FRAMEWORKS = [
  {
    id: "eba", name: "EBA ICT Risk Management", issuer: "European Banking Authority", color: "#00e5ff",
    reqs: [
      { id: "eba_1", text: "ICT risk management framework documented and board-approved" },
      { id: "eba_2", text: "Major ICT incident reporting procedures established" },
      { id: "eba_3", text: "Third-party ICT service provider oversight programme" },
      { id: "eba_4", text: "Digital operational resilience testing (DORA alignment)" },
    ],
  },
  {
    id: "fsb", name: "FSB Cyber Incident Response", issuer: "Financial Stability Board", color: "#8b5cf6",
    reqs: [
      { id: "fsb_1", text: "Cyber incident response framework aligned to NIST CSF" },
      { id: "fsb_2", text: "Cross-border incident coordination protocols defined" },
      { id: "fsb_3", text: "Cyber exercise programme (annual Red Team minimum)" },
    ],
  },
  {
    id: "occ", name: "OCC Business Continuity", issuer: "Office of the Comptroller of the Currency", color: "#10b981",
    reqs: [
      { id: "occ_1", text: "Business Continuity Plan reviewed and updated annually" },
      { id: "occ_2", text: "RTO and RPO objectives tested against documented thresholds" },
      { id: "occ_3", text: "Concentration risk for critical third-party vendors assessed" },
    ],
  },
  {
    id: "pci", name: "PCI DSS Cloud Guidelines", issuer: "PCI Security Standards Council", color: "#f59e0b",
    reqs: [
      { id: "pci_1", text: "Shared responsibility matrix defined for cloud environments" },
      { id: "pci_2", text: "Cardholder data environment scoped and isolated in cloud" },
      { id: "pci_3", text: "Penetration testing of cloud infrastructure (annual minimum)" },
      { id: "pci_4", text: "Cloud provider PCI DSS compliance attestation obtained" },
    ],
  },
  {
    id: "basel", name: "Basel Operational Resilience", issuer: "Basel Committee on Banking Supervision", color: "#ff8f00",
    reqs: [
      { id: "basel_1", text: "Critical business services mapped with impact tolerances" },
      { id: "basel_2", text: "Scenario testing for severe but plausible disruptions" },
      { id: "basel_3", text: "Recovery strategies validated through end-to-end testing" },
    ],
  },
];

// ═══════════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════════

const strategyBaseScore = Math.round(RESILIENCE_STRATEGIES.reduce((s, r) => s + r.rate, 0) / RESILIENCE_STRATEGIES.length);

function getBarColor(rate) {
  if (rate >= 70) return C.green;
  if (rate >= 50) return C.amber;
  return C.red;
}

function getStatusColor(status) {
  if (status === "healthy")  return C.green;
  if (status === "degraded") return C.amber;
  return C.red;
}

function getRatingColor(rating) {
  if (rating === "Very High") return "#8b5cf6";
  if (rating === "High")      return "#3b82f6";
  if (rating === "Medium")    return "#ff8f00";
  if (rating === "Low")       return "#ff4444";
  return "#6b7280";
}

function formatMins(mins) {
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60 > 0 ? (mins % 60) + "m" : ""}`.trim();
}

// ═══════════════════════════════════════════════════════════════
// SHARED UI COMPONENTS
// ═══════════════════════════════════════════════════════════════

function Card({ children, className = "" }) {
  return (
    <div className={`rounded-xl border p-4 ${className}`} style={{ backgroundColor: C.card, borderColor: C.border }}>
      {children}
    </div>
  );
}

function SectionTitle({ children, sub, accent = C.cyan }) {
  return (
    <div className="mb-4">
      <h3 className="font-semibold text-sm" style={{ color: C.text }}>{children}</h3>
      {sub && <p className="text-xs mt-0.5" style={{ color: C.muted }}>{sub}</p>}
    </div>
  );
}

function KPICard({ label, value, sub, color = C.cyan, icon }) {
  return (
    <div className="rounded-xl border p-4 flex flex-col gap-1" style={{ backgroundColor: C.card, borderColor: C.border }}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium" style={{ color: C.muted }}>{label}</span>
        <span className="text-lg">{icon}</span>
      </div>
      <div className="text-2xl font-bold font-mono" style={{ color }}>{value}</div>
      {sub && <div className="text-xs" style={{ color: C.muted }}>{sub}</div>}
    </div>
  );
}

function StatusDot({ status, pulse = false }) {
  const color = getStatusColor(status);
  return (
    <div className="relative flex-shrink-0">
      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
      {pulse && status !== "healthy" && (
        <div className="absolute inset-0 w-2.5 h-2.5 rounded-full pulse-dot" style={{ backgroundColor: color, opacity: 0.5 }} />
      )}
    </div>
  );
}

function SemiGauge({ value, max = 100, color = C.cyan, size = 80 }) {
  const pct = Math.min(Math.max(value / max, 0), 1);
  const r = 34; const cx = 44; const cy = 44;
  const arc = Math.PI * r;
  const dash = arc * pct;
  return (
    <svg viewBox="0 0 88 52" width={size} height={size * 0.6}>
      <path d={`M 10 48 A ${r} ${r} 0 0 1 78 48`} fill="none" stroke="#21262d" strokeWidth="8" strokeLinecap="round" />
      <path d={`M 10 48 A ${r} ${r} 0 0 1 78 48`} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
        strokeDasharray={`${dash} ${arc}`} />
      <text x="44" y="44" textAnchor="middle" fill={C.text} fontSize="12" fontWeight="bold">{Math.round(value)}</text>
    </svg>
  );
}

function RatingPill({ rating }) {
  const color = getRatingColor(rating);
  return (
    <span className="text-xs px-1.5 py-0.5 rounded font-semibold" style={{ backgroundColor: color + "20", color }}>
      {rating}
    </span>
  );
}

function SeverityBadge({ level }) {
  const map = { CRITICAL: C.red, WARNING: C.amber, INFO: C.cyan };
  const color = map[level] || C.gray;
  return (
    <span className="text-xs px-1.5 py-0.5 rounded font-bold tracking-wide" style={{ backgroundColor: color + "20", color }}>
      {level}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════════
// ARCHITECTURE DIAGRAM (Tab 2)
// ═══════════════════════════════════════════════════════════════

function ArchDiagram({ affected, hasScenario }) {
  const nodeMap = Object.fromEntries(DIAG_NODES.map(n => [n.id, n]));

  function nodeStyle(id) {
    if (affected.includes(id)) return { fill: "#2d0000", stroke: C.red, textColor: C.red, pulse: true };
    if (hasScenario)           return { fill: "#002810", stroke: C.green, textColor: C.green, pulse: false };
    return { fill: "#1c2128", stroke: "#30363d", textColor: C.muted, pulse: false };
  }

  function edgeColor(fromId, toId) {
    if (affected.includes(fromId) && affected.includes(toId)) return C.red;
    if (affected.includes(fromId) || affected.includes(toId)) return C.amber;
    if (hasScenario) return C.green;
    return "#30363d";
  }

  return (
    <svg viewBox="0 0 460 510" className="w-full" style={{ background: "#0d1117", borderRadius: 8 }}>
      <defs>
        <marker id="arr-g" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill={C.green} />
        </marker>
        <marker id="arr-r" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill={C.red} />
        </marker>
        <marker id="arr-a" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill={C.amber} />
        </marker>
        <marker id="arr-d" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="#30363d" />
        </marker>
      </defs>

      {/* Edges */}
      {DIAG_EDGES.map(([fromId, toId], i) => {
        const f = nodeMap[fromId]; const t = nodeMap[toId];
        if (!f || !t) return null;
        const ec = edgeColor(fromId, toId);
        const markerId = ec === C.green ? "arr-g" : ec === C.red ? "arr-r" : ec === C.amber ? "arr-a" : "arr-d";
        const dx = t.cx - f.cx; const dy = t.cy - f.cy;
        const len = Math.sqrt(dx * dx + dy * dy);
        const ux = dx / len; const uy = dy / len;
        const startX = f.cx + ux * (f.w / 2 + 2);
        const startY = f.cy + uy * (f.h / 2 + 2);
        const endX = t.cx - ux * (t.w / 2 + 10);
        const endY = t.cy - uy * (t.h / 2 + 10);
        return (
          <line key={i} x1={startX} y1={startY} x2={endX} y2={endY}
            stroke={ec} strokeWidth="1.5" markerEnd={`url(#${markerId})`} opacity="0.8" />
        );
      })}

      {/* Nodes */}
      {DIAG_NODES.map((node) => {
        const s = nodeStyle(node.id);
        return (
          <g key={node.id} className={s.pulse ? "pulse-red" : ""}>
            <rect
              x={node.cx - node.w / 2} y={node.cy - node.h / 2}
              width={node.w} height={node.h} rx="5"
              fill={s.fill} stroke={s.stroke} strokeWidth={s.pulse ? 2 : 1}
            />
            <text x={node.cx} y={node.cy + 4} textAnchor="middle"
              fill={s.textColor} fontSize="9" fontFamily="monospace" fontWeight="500">
              {node.id}
            </text>
            {/* CB indicator for affected */}
            {s.pulse && (
              <text x={node.cx + node.w / 2 - 2} y={node.cy - node.h / 2 - 2}
                textAnchor="end" fill={C.amber} fontSize="8">CB</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════════
// TAB 1 — RESILIENCE POSTURE DASHBOARD
// ═══════════════════════════════════════════════════════════════

function Tab1Dashboard({ activeIncidents, currentMTTR, complianceScore }) {
  const stratChartData = RESILIENCE_STRATEGIES.map(s => ({
    name: s.name.length > 28 ? s.name.slice(0, 26) + "…" : s.name,
    rate: s.rate,
    color: getBarColor(s.rate),
  }));

  const healthyCount = INITIAL_SERVICES.filter(s => s.status === "healthy").length;
  const resilienceScore = Math.round(strategyBaseScore * 0.5 + complianceScore * 0.3 + (healthyCount / INITIAL_SERVICES.length) * 20);

  return (
    <div className="space-y-5">
      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPICard label="Resilience Score" value={`${resilienceScore}`} sub="/ 100 composite" color={resilienceScore >= 70 ? C.green : resilienceScore >= 50 ? C.amber : C.red} icon="🛡️" />
        <KPICard label="Systems Online" value={`${healthyCount}/${INITIAL_SERVICES.length}`} sub="services healthy" color={C.green} icon="💚" />
        <KPICard label="Active Incidents" value={activeIncidents} sub={activeIncidents === 0 ? "All clear" : "In simulation"} color={activeIncidents > 0 ? C.red : C.green} icon="🚨" />
        <KPICard label="MTTR (avg)" value={currentMTTR > 0 ? `${currentMTTR}m` : "4m 22s"} sub="mean recovery time" color={C.cyan} icon="⏱️" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Impact Assessment */}
        <Card>
          <SectionTitle sub="Business impact categories — severity, duration, and strategic dimension">
            Impact Assessment (Table 1)
          </SectionTitle>
          <div className="space-y-3">
            {IMPACT_CATEGORIES.map((ic, i) => (
              <div key={i}>
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: ic.color }} />
                    <span className="text-xs font-medium" style={{ color: C.text }}>{ic.name}</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: ic.color + "20", color: ic.color }}>{ic.duration}</span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-gray-800" style={{ color: C.muted }}>{ic.dimension}</span>
                    <span className="text-xs font-bold font-mono" style={{ color: ic.color }}>{ic.severity}/10</span>
                  </div>
                </div>
                <div className="h-2 rounded-full" style={{ backgroundColor: C.border }}>
                  <div className="h-2 rounded-full transition-all duration-500" style={{ width: `${ic.severity * 10}%`, backgroundColor: ic.color }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Strategy Chart */}
        <Card>
          <SectionTitle sub="Implementation rates for 10 resilience strategies (Table 2)">
            Resilience Strategy Implementation
          </SectionTitle>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={stratChartData} layout="vertical" margin={{ top: 0, right: 30, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#21262d" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: C.muted, fontSize: 9 }} tickFormatter={v => `${v}%`} />
              <YAxis type="category" dataKey="name" width={160} tick={{ fill: C.muted, fontSize: 9 }} />
              <Tooltip contentStyle={TT_STYLE} formatter={(v) => [`${v}%`, "Rate"]} />
              <Bar dataKey="rate" radius={[0, 3, 3, 0]} label={{ position: "right", fontSize: 9, fill: C.muted, formatter: v => `${v}%` }}>
                {stratChartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* System Health Grid */}
      <Card>
        <SectionTitle sub="Real-time service health across all 12 monitored components">
          System Health Grid
        </SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {INITIAL_SERVICES.map((svc, i) => (
            <div key={i} className="rounded-lg border p-3 flex flex-col gap-1.5" style={{ backgroundColor: "#0d1117", borderColor: C.border }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium truncate" style={{ color: C.text, maxWidth: "80%" }}>{svc.name}</span>
                <StatusDot status={svc.status} pulse={true} />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-mono font-bold" style={{ color: getStatusColor(svc.status) }}>{svc.uptime}%</span>
                <span className="text-xs" style={{ color: C.muted }}>uptime</span>
              </div>
              <div className="text-xs" style={{ color: C.muted }}>Last: {svc.lastIncident}</div>
              <div className="h-1 rounded-full" style={{ backgroundColor: C.border }}>
                <div className="h-1 rounded-full" style={{ width: `${Math.min(svc.uptime, 100)}%`, backgroundColor: getStatusColor(svc.status) }} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// TAB 2 — FAILURE SIMULATOR
// ═══════════════════════════════════════════════════════════════

function Tab2Simulator({ onIncidentChange }) {
  const [scenario, setScenario] = useState(null);
  const [progress, setProgress] = useState(0); // 0-100
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState([]);

  const phases = ["Detection", "Circuit Break", "Failover", "Recovery", "Validation"];

  function injectFailure(sc) {
    setScenario(sc);
    setProgress(0);
    setRunning(true);
    setLog([]);
    onIncidentChange(1);
  }

  function reset() {
    setScenario(null);
    setProgress(0);
    setRunning(false);
    setLog([]);
    onIncidentChange(0);
  }

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setProgress(p => {
        const next = p + 2;
        // At each 20% threshold, add a log entry
        const phaseIdx = Math.floor(next / 20);
        if (Math.floor(p / 20) < phaseIdx && phaseIdx <= 5 && scenario) {
          const logEntry = scenario.logs[Math.min(phaseIdx - 1, scenario.logs.length - 1)];
          if (logEntry) {
            setLog(prev => [...prev, {
              time: new Date().toLocaleTimeString(),
              ...logEntry,
            }]);
          }
        }
        if (next >= 100) {
          setRunning(false);
          onIncidentChange(0);
          return 100;
        }
        return next;
      });
    }, 120);
    return () => clearInterval(interval);
  }, [running, scenario]);

  const currentPhase = Math.min(Math.floor(progress / 20), 4);

  return (
    <div className="space-y-5">
      {/* Failure Injection Buttons */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <SectionTitle sub="Select a failure scenario to inject into the simulated architecture">
            Failure Injection Panel
          </SectionTitle>
          <button
            onClick={reset}
            className="text-xs px-3 py-1.5 rounded border font-semibold transition-colors"
            style={{ borderColor: C.red, color: C.red, backgroundColor: C.red + "10" }}
          >
            ↺ Reset All
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {FAILURE_SCENARIOS.map((sc) => {
            const isActive = scenario?.id === sc.id;
            const sevColor = sc.severity === "CRITICAL" ? C.red : C.amber;
            return (
              <button
                key={sc.id}
                onClick={() => !running && injectFailure(sc)}
                disabled={running}
                className="rounded-lg border p-3 text-left transition-all duration-150 hover:opacity-90 disabled:opacity-40"
                style={{
                  backgroundColor: isActive ? sevColor + "15" : "#0d1117",
                  borderColor: isActive ? sevColor : C.border,
                  cursor: running ? "not-allowed" : "pointer",
                }}
              >
                <div className="text-lg mb-1">{sc.icon}</div>
                <div className="text-xs font-semibold" style={{ color: isActive ? sevColor : C.text }}>{sc.label}</div>
                <div className="mt-1">
                  <span className="text-xs px-1 py-0.5 rounded" style={{ backgroundColor: sevColor + "20", color: sevColor }}>{sc.severity}</span>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Architecture Diagram + Log */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <SectionTitle sub={scenario ? `Active scenario: ${scenario.label}` : "No active scenario"}>
            Architecture Visualization
          </SectionTitle>
          <ArchDiagram affected={scenario?.affected || []} hasScenario={!!scenario} />
          {scenario && (
            <div className="mt-3 flex gap-3 text-xs flex-wrap">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: C.red }} /> Affected (circuit breaking)</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: C.green }} /> Healthy</span>
              <span className="flex items-center gap-1"><span className="text-xs font-mono" style={{ color: C.amber }}>CB</span> Circuit Breaker Open</span>
            </div>
          )}
        </Card>

        <Card>
          <SectionTitle sub="Real-time event log during simulation">
            Incident Log
          </SectionTitle>
          <div className="space-y-2 h-64 overflow-y-auto pr-1">
            {log.length === 0 && (
              <div className="text-xs text-center py-8" style={{ color: C.muted }}>
                {scenario ? "Simulation initialising…" : "Inject a failure to begin logging"}
              </div>
            )}
            {log.map((entry, i) => (
              <div key={i} className="rounded-lg p-2.5 border" style={{ backgroundColor: "#0d1117", borderColor: C.border }}>
                <div className="flex items-center gap-2 mb-1">
                  <SeverityBadge level={entry.level} />
                  <span className="text-xs font-mono" style={{ color: C.muted }}>{entry.time}</span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: C.text }}>{entry.msg}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recovery Timeline */}
      {scenario && (
        <Card>
          <SectionTitle sub={`Recovery timeline for: ${scenario.label} (Tier ${scenario.tier})`}>
            Recovery Timeline
          </SectionTitle>
          <div className="mb-3">
            <div className="flex rounded-lg overflow-hidden h-8 border" style={{ borderColor: C.border }}>
              {phases.map((ph, i) => {
                const phProgress = Math.max(0, Math.min(100, (progress - i * 20) * 5));
                const isDone = progress >= (i + 1) * 20;
                const isActive = i === currentPhase && running;
                const bg = isDone ? C.green : isActive ? C.cyan : "#21262d";
                return (
                  <div key={i} className="flex-1 relative flex items-center justify-center transition-colors duration-300" style={{ backgroundColor: isDone ? C.green + "30" : isActive ? C.cyan + "20" : "#21262d" }}>
                    <span className="text-xs font-semibold z-10 truncate px-1" style={{ color: isDone ? C.green : isActive ? C.cyan : C.muted, fontSize: "10px" }}>
                      {ph}
                    </span>
                    {isActive && (
                      <div className="absolute left-0 top-0 bottom-0 transition-all duration-100" style={{ width: `${phProgress}%`, backgroundColor: C.cyan + "30" }} />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-xs mt-1" style={{ color: C.muted }}>
              <span>{scenario.detect}</span>
              <span>{scenario.cb}</span>
              <span>{scenario.failover}</span>
              <span>{scenario.recovery}</span>
              <span>{scenario.validate}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: C.border }}>
              <div className="h-2 rounded-full transition-all duration-100" style={{ width: `${progress}%`, backgroundColor: progress >= 100 ? C.green : C.cyan }} />
            </div>
            <span className="text-xs font-mono font-bold" style={{ color: progress >= 100 ? C.green : C.cyan }}>
              {progress >= 100 ? "RECOVERED" : running ? `${progress}%` : "READY"}
            </span>
          </div>
        </Card>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// TAB 3 — TIERED RECOVERY PLANNER
// ═══════════════════════════════════════════════════════════════

function Tab3RecoveryPlanner() {
  const initRTO = Object.fromEntries(ALL_TIER_SYSTEMS.map(s => [s.id, s.defRTO]));
  const initRPO = Object.fromEntries(ALL_TIER_SYSTEMS.map(s => [s.id, s.defRPO]));
  const [rtos, setRTOs] = useState(initRTO);
  const [rpos, setRPOs] = useState(initRPO);
  const [expanded, setExpanded] = useState({ 1: true, 2: false, 3: false });

  const toggleTier = (t) => setExpanded(p => ({ ...p, [t]: !p[t] }));

  function readinessScore(sys) {
    const rtoRatio = sys.benchRTO / Math.max(rtos[sys.id], 1);
    const rpoRatio = sys.benchRPO / Math.max(rpos[sys.id], 1);
    return Math.min(100, Math.round((Math.min(rtoRatio, 1) + Math.min(rpoRatio, 1)) / 2 * 100));
  }

  const complianceRisk = (sys) => {
    const rto = rtos[sys.id];
    if (rto <= sys.benchRTO * 0.5) return "Low";
    if (rto <= sys.benchRTO) return "Medium";
    if (rto <= sys.benchRTO * 2) return "High";
    return "Critical";
  };

  const riskColor = (r) => ({ Low: C.green, Medium: C.amber, High: C.red, Critical: C.darkRed }[r] || C.gray);

  const tierBorderColor = { 1: C.red, 2: C.amber, 3: C.cyan };
  const tierLabel = { 1: "TIER 1 — Critical (RTO: Seconds to Minutes)", 2: "TIER 2 — Important (RTO: Minutes to Hours)", 3: "TIER 3 — Supportive (RTO: Hours to Days)" };

  // Radar chart for gap analysis
  const radarData = ALL_TIER_SYSTEMS.map(sys => ({
    system: sys.name.split(" ")[0],
    yourRTO: Math.round((sys.benchRTO / Math.max(rtos[sys.id], 1)) * 100),
    benchmark: 100,
  }));

  return (
    <div className="space-y-5">
      {[1, 2, 3].map(tier => {
        const systems = ALL_TIER_SYSTEMS.filter(s => s.tier === tier);
        return (
          <Card key={tier} style={{ borderColor: tierBorderColor[tier] + "40" }}>
            <button
              className="w-full flex items-center justify-between mb-2"
              onClick={() => toggleTier(tier)}
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ backgroundColor: tierBorderColor[tier] + "20", color: tierBorderColor[tier] }}>
                  TIER {tier}
                </span>
                <span className="text-sm font-semibold" style={{ color: C.text }}>{tierLabel[tier]}</span>
              </div>
              <span style={{ color: C.muted }}>{expanded[tier] ? "▲" : "▼"}</span>
            </button>

            {expanded[tier] && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                {systems.map(sys => {
                  const rs = readinessScore(sys);
                  return (
                    <div key={sys.id} className="rounded-lg border p-3 space-y-3" style={{ backgroundColor: "#0d1117", borderColor: C.border }}>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold leading-tight" style={{ color: C.text }}>{sys.name}</span>
                        <span className="text-xs px-1.5 py-0.5 rounded flex-shrink-0" style={{ backgroundColor: tierBorderColor[tier] + "20", color: tierBorderColor[tier] }}>
                          {sys.impact}
                        </span>
                      </div>

                      <div className="flex justify-center">
                        <div className="text-center">
                          <SemiGauge value={rs} size={70} color={rs >= 70 ? C.green : rs >= 40 ? C.amber : C.red} />
                          <div className="text-xs" style={{ color: C.muted }}>Readiness {rs}%</div>
                        </div>
                      </div>

                      {/* RTO Slider */}
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span style={{ color: C.muted }}>RTO</span>
                          <span className="font-bold font-mono" style={{ color: C.cyan }}>{formatMins(rtos[sys.id])}</span>
                        </div>
                        <input type="range" min={sys.rtoMin} max={sys.rtoMax} step={tier === 1 ? 5 : tier === 2 ? 15 : 60}
                          value={rtos[sys.id]}
                          onChange={e => setRTOs(p => ({ ...p, [sys.id]: parseInt(e.target.value) }))}
                          className="w-full" style={{ accentColor: C.cyan }} />
                        <div className="flex justify-between text-xs" style={{ color: C.border }}>
                          <span>{formatMins(sys.rtoMin)}</span>
                          <span className="text-xs" style={{ color: C.muted }}>Benchmark: {formatMins(sys.benchRTO)}</span>
                          <span>{formatMins(sys.rtoMax)}</span>
                        </div>
                      </div>

                      {/* RPO Slider */}
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span style={{ color: C.muted }}>RPO</span>
                          <span className="font-bold font-mono" style={{ color: "#8b5cf6" }}>{formatMins(rpos[sys.id])}</span>
                        </div>
                        <input type="range" min={sys.rpoMin} max={sys.rpoMax} step={tier === 1 ? 5 : tier === 2 ? 5 : 15}
                          value={rpos[sys.id]}
                          onChange={e => setRPOs(p => ({ ...p, [sys.id]: parseInt(e.target.value) }))}
                          className="w-full" style={{ accentColor: "#8b5cf6" }} />
                        <div className="flex justify-between text-xs" style={{ color: C.border }}>
                          <span>{sys.rpoMin}m</span>
                          <span className="text-xs" style={{ color: C.muted }}>Benchmark: {sys.benchRPO}m</span>
                          <span>{formatMins(sys.rpoMax)}</span>
                        </div>
                      </div>

                      <div className="flex justify-between text-xs pt-1 border-t" style={{ borderColor: C.border }}>
                        <span style={{ color: C.muted }}>Testing: <span style={{ color: C.text }}>{sys.freq}</span></span>
                        <span style={{ color: C.muted }}>Alloc: <span style={{ color: tierBorderColor[tier] }}>High</span></span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        );
      })}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Radar Chart */}
        <Card>
          <SectionTitle sub="Your RTO configuration vs. paper benchmarks (100 = meeting benchmark)">
            Recovery Gap Analysis
          </SectionTitle>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
              <PolarGrid stroke="#21262d" />
              <PolarAngleAxis dataKey="system" tick={{ fill: C.muted, fontSize: 9 }} />
              <PolarRadiusAxis domain={[0, 120]} tick={{ fill: C.muted, fontSize: 8 }} tickCount={4} />
              <Radar name="Your RTO" dataKey="yourRTO" stroke={C.cyan} fill={C.cyan} fillOpacity={0.2} strokeWidth={2} />
              <Radar name="Benchmark" dataKey="benchmark" stroke={C.green} fill={C.green} fillOpacity={0.05} strokeWidth={1} strokeDasharray="4 2" />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Tooltip contentStyle={TT_STYLE} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>

        {/* BIA Summary Table */}
        <Card>
          <SectionTitle sub="Auto-generated Business Impact Analysis based on current slider settings">
            BIA Summary Table
          </SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b" style={{ borderColor: C.border }}>
                  {["System", "Tier", "RTO", "RPO", "Risk"].map(h => (
                    <th key={h} className="text-left py-2 pr-3 font-semibold" style={{ color: C.muted }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ALL_TIER_SYSTEMS.map(sys => {
                  const risk = complianceRisk(sys);
                  return (
                    <tr key={sys.id} className="border-b hover:bg-white/5 transition-colors" style={{ borderColor: C.border + "50" }}>
                      <td className="py-2 pr-3 font-medium" style={{ color: C.text }}>{sys.name.split(" ").slice(0, 2).join(" ")}</td>
                      <td className="pr-3">
                        <span className="px-1.5 py-0.5 rounded" style={{ backgroundColor: tierBorderColor[sys.tier] + "20", color: tierBorderColor[sys.tier] }}>T{sys.tier}</span>
                      </td>
                      <td className="pr-3 font-mono" style={{ color: C.cyan }}>{formatMins(rtos[sys.id])}</td>
                      <td className="pr-3 font-mono" style={{ color: "#8b5cf6" }}>{formatMins(rpos[sys.id])}</td>
                      <td>
                        <span className="px-1.5 py-0.5 rounded font-semibold" style={{ backgroundColor: riskColor(risk) + "20", color: riskColor(risk) }}>{risk}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// TAB 4 — ARCHITECTURE PATTERN ANALYZER
// ═══════════════════════════════════════════════════════════════

function Tab4PatternAnalyzer() {
  const [selectedReqs, setSelectedReqs] = useState({});
  const toggleReq = id => setSelectedReqs(p => ({ ...p, [id]: !p[id] }));

  const selected = Object.entries(selectedReqs).filter(([, v]) => v).map(([k]) => k);

  const recommendation = useMemo(() => {
    if (!selected.length) return null;
    const scores = ARCH_PATTERNS.map(p => {
      const matches = selected.filter(r => p.recommends.includes(r)).length;
      return { ...p, score: Math.round((matches / Math.max(selected.length, 1)) * 100) };
    }).sort((a, b) => b.score - a.score);
    return scores;
  }, [selected]);

  return (
    <div className="space-y-5">
      {/* Pattern Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {ARCH_PATTERNS.map((p) => (
          <Card key={p.id} style={{ borderColor: p.color + "40" }}>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">{p.icon}</span>
              <h3 className="font-bold text-sm" style={{ color: p.color }}>{p.name}</h3>
            </div>
            <div className="space-y-3">
              {p.features.map((f, i) => (
                <div key={i} className="rounded-lg p-2.5" style={{ backgroundColor: "#0d1117" }}>
                  <div className="text-xs font-semibold mb-1.5" style={{ color: C.text }}>{f.name}</div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                    {[["Benefit", f.benefit], ["Complexity", f.complexity], ["Maturity", f.maturity], ["Regulatory", f.regulatory]].map(([label, val]) => (
                      <div key={label} className="flex items-center justify-between">
                        <span className="text-xs" style={{ color: C.muted }}>{label}</span>
                        <RatingPill rating={val} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Pattern Recommender */}
        <Card>
          <SectionTitle sub="Check your requirements — the tool recommends the best architectural pattern">
            Pattern Recommender
          </SectionTitle>
          <div className="space-y-2 mb-4">
            {PATTERN_REQS.map(req => (
              <label key={req.id} className="flex items-center gap-2.5 cursor-pointer group select-none" onClick={() => toggleReq(req.id)}>
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${selectedReqs[req.id] ? "bg-cyan-400 border-cyan-400" : "border-gray-600 group-hover:border-gray-400"}`} style={selectedReqs[req.id] ? { backgroundColor: C.cyan, borderColor: C.cyan } : {}}>
                  {selectedReqs[req.id] && <span className="text-black text-xs leading-none font-bold">✓</span>}
                </div>
                <span className="text-xs" style={{ color: C.text }}>{req.label}</span>
              </label>
            ))}
          </div>

          {recommendation && recommendation.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: C.muted }}>Recommendations:</div>
              {recommendation.map((p, i) => (
                <div key={p.id} className="rounded-lg p-3 border" style={{ backgroundColor: "#0d1117", borderColor: p.color + (i === 0 ? "80" : "20") }}>
                  <div className="flex justify-between items-center mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span>{p.icon}</span>
                      <span className="text-xs font-bold" style={{ color: p.color }}>{p.name}</span>
                      {i === 0 && <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: p.color + "20", color: p.color }}>Best match</span>}
                    </div>
                    <span className="text-sm font-bold font-mono" style={{ color: p.color }}>{p.score}%</span>
                  </div>
                  {i === 0 && <p className="text-xs leading-relaxed" style={{ color: C.muted }}>{p.rationale}</p>}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Grouped Bar Chart */}
        <Card>
          <SectionTitle sub="Complexity vs. Regulatory Alignment per pattern feature (1=Low, 5=Very High)">
            Complexity vs. Regulatory Alignment
          </SectionTitle>
          <ResponsiveContainer width="100%" height={340}>
            <BarChart data={PATTERN_CHART_DATA} margin={{ top: 5, right: 10, bottom: 40, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
              <XAxis dataKey="feature" tick={{ fill: C.muted, fontSize: 8 }} angle={-35} textAnchor="end" interval={0} />
              <YAxis domain={[0, 5]} tick={{ fill: C.muted, fontSize: 9 }} />
              <Tooltip contentStyle={TT_STYLE} labelStyle={{ color: C.text }} itemStyle={{ color: C.muted }} />
              <Legend wrapperStyle={{ fontSize: "10px", paddingTop: "8px" }} />
              <Bar dataKey="msComplexity" name="MS Complexity" fill={C.cyan} opacity={0.85} radius={[2, 2, 0, 0]} />
              <Bar dataKey="msRegulatory" name="MS Regulatory" fill="#00bcd4" opacity={0.6} radius={[2, 2, 0, 0]} />
              <Bar dataKey="edComplexity" name="ED Complexity" fill="#8b5cf6" opacity={0.85} radius={[2, 2, 0, 0]} />
              <Bar dataKey="edRegulatory" name="ED Regulatory" fill="#a78bfa" opacity={0.6} radius={[2, 2, 0, 0]} />
              <Bar dataKey="mrComplexity" name="MR Complexity" fill="#10b981" opacity={0.85} radius={[2, 2, 0, 0]} />
              <Bar dataKey="mrRegulatory" name="MR Regulatory" fill="#34d399" opacity={0.6} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// TAB 5 — BUSINESS CONTINUITY PLANNER
// ═══════════════════════════════════════════════════════════════

function Tab5BCP({ complianceChecks, onComplianceChange }) {
  const [incidentType, setIncidentType] = useState(INCIDENT_TYPES[0]);
  const [expandedRunbook, setExpandedRunbook] = useState(null);
  const [auditDates, setAuditDates] = useState(
    Object.fromEntries(COMPLIANCE_FRAMEWORKS.map(f => [f.id, "2025-01-15"]))
  );

  const template = INCIDENT_TEMPLATES[incidentType];

  const totalReqs = COMPLIANCE_FRAMEWORKS.reduce((s, f) => s + f.reqs.length, 0);
  const totalChecked = Object.values(complianceChecks).filter(Boolean).length;
  const overallPct = Math.round((totalChecked / totalReqs) * 100);

  const donutData = COMPLIANCE_FRAMEWORKS.map(f => {
    const done = f.reqs.filter(r => complianceChecks[r.id]).length;
    return { name: f.id.toUpperCase(), value: done, total: f.reqs.length, color: f.color };
  });

  return (
    <div className="space-y-5">
      {/* Panel A: Communication Strategy Builder */}
      <Card>
        <SectionTitle sub="Generate incident communication templates, escalation paths, and regulatory obligations">
          Panel A: Communication Strategy Builder
        </SectionTitle>
        <div className="mb-4">
          <label className="text-xs font-semibold mb-1 block" style={{ color: C.muted }}>Incident Type</label>
          <select
            value={incidentType}
            onChange={e => setIncidentType(e.target.value)}
            className="rounded-lg border px-3 py-2 text-sm w-full md:w-80"
            style={{ backgroundColor: "#0d1117", borderColor: C.border, color: C.text, outline: "none" }}
          >
            {INCIDENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-3">
            {/* Customer Notification */}
            <div className="rounded-lg border p-3" style={{ backgroundColor: "#0d1117", borderColor: C.border }}>
              <div className="text-xs font-semibold mb-2" style={{ color: C.cyan }}>📢 Customer Notification Draft</div>
              <p className="text-xs leading-relaxed" style={{ color: C.text }}>{template.customer}</p>
            </div>
            {/* Escalation Checklist */}
            <div className="rounded-lg border p-3" style={{ backgroundColor: "#0d1117", borderColor: C.border }}>
              <div className="text-xs font-semibold mb-2" style={{ color: C.amber }}>⚡ Internal Escalation Checklist</div>
              <ul className="space-y-1">
                {template.escalation.map((item, i) => (
                  <li key={i} className="text-xs flex items-start gap-2" style={{ color: C.text }}>
                    <span style={{ color: C.amber }}>→</span>{item}
                  </li>
                ))}
              </ul>
            </div>
            {/* Regulatory */}
            <div className="rounded-lg border p-3" style={{ backgroundColor: "#0d1117", borderColor: C.border }}>
              <div className="text-xs font-semibold mb-2" style={{ color: C.red }}>⚖️ Regulatory Notifications</div>
              <ul className="space-y-1">
                {template.regulatory.map((item, i) => (
                  <li key={i} className="text-xs flex items-start gap-2" style={{ color: C.text }}>
                    <span style={{ color: C.red }}>!</span>{item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border p-2.5 text-xs" style={{ backgroundColor: "#0d1117", borderColor: C.border, color: C.muted }}>
              <span style={{ color: C.cyan }}>⏱ Timeline: </span>{template.timeline}
            </div>
          </div>

          {/* Escalation Path */}
          <div>
            <div className="text-xs font-semibold mb-3" style={{ color: C.muted }}>Escalation Path</div>
            <div className="space-y-2">
              {template.escalationPath.map((step, i, arr) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="rounded-lg border px-3 py-2 flex-1" style={{ backgroundColor: "#0d1117", borderColor: step.color + "50" }}>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold" style={{ color: step.color }}>{step.role}</span>
                      <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: step.color + "15", color: step.color }}>{step.threshold}</span>
                    </div>
                  </div>
                  {i < arr.length - 1 && <span className="text-xs" style={{ color: C.muted }}>↓</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Panel B: Runbook Manager */}
      <Card>
        <SectionTitle sub="Pre-built runbooks with 5-phase decision trees for each failure scenario">
          Panel B: Runbook Manager
        </SectionTitle>
        <div className="space-y-2">
          {RUNBOOKS.map(rb => {
            const isExp = expandedRunbook === rb.id;
            const statusColor = rb.status === "Current" ? C.green : rb.status === "Needs Review" ? C.amber : C.red;
            return (
              <div key={rb.id} className="rounded-lg border overflow-hidden" style={{ backgroundColor: "#0d1117", borderColor: C.border }}>
                <div className="flex items-center justify-between p-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="text-xs font-semibold truncate" style={{ color: C.text }}>{rb.name}</span>
                    <span className="text-xs px-1.5 py-0.5 rounded flex-shrink-0" style={{ backgroundColor: statusColor + "20", color: statusColor }}>{rb.status}</span>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-xs" style={{ color: C.muted }}>Tested: {rb.lastTested}</span>
                    <button
                      onClick={() => setExpandedRunbook(isExp ? null : rb.id)}
                      className="text-xs px-2.5 py-1 rounded border transition-colors"
                      style={{ borderColor: C.cyan + "50", color: C.cyan, backgroundColor: isExp ? C.cyan + "15" : "transparent" }}
                    >
                      {isExp ? "Hide" : "View Steps"}
                    </button>
                  </div>
                </div>
                {isExp && (
                  <div className="border-t p-3 space-y-2" style={{ borderColor: C.border }}>
                    {rb.steps.map((step, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="text-xs font-bold font-mono w-28 flex-shrink-0" style={{ color: C.cyan }}>{step.phase}</span>
                        <p className="text-xs leading-relaxed" style={{ color: C.text }}>{step.action}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Panel C: Compliance Tracker */}
      <Card>
        <SectionTitle sub="Track compliance requirements across EBA, FSB, OCC, PCI DSS, and Basel frameworks">
          Panel C: Compliance Documentation Tracker
        </SectionTitle>

        {/* Donut Chart */}
        <div className="flex flex-col md:flex-row items-center gap-6 mb-5">
          <div className="flex-shrink-0">
            <ResponsiveContainer width={180} height={160}>
              <PieChart>
                <Pie data={[{ value: totalChecked }, { value: totalReqs - totalChecked }]}
                  cx={85} cy={75} innerRadius={45} outerRadius={70} startAngle={90} endAngle={-270} dataKey="value">
                  <Cell fill={overallPct >= 80 ? C.green : overallPct >= 50 ? C.amber : C.red} />
                  <Cell fill="#21262d" />
                </Pie>
                <text x={90} y={70} textAnchor="middle" fill={C.text} fontSize="20" fontWeight="bold">{overallPct}%</text>
                <text x={90} y={88} textAnchor="middle" fill={C.muted} fontSize="10">Compliant</text>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-2.5">
            {COMPLIANCE_FRAMEWORKS.map(f => {
              const done = f.reqs.filter(r => complianceChecks[r.id]).length;
              const pct = Math.round((done / f.reqs.length) * 100);
              return (
                <div key={f.id} className="rounded-lg border p-2.5" style={{ backgroundColor: "#0d1117", borderColor: f.color + "30" }}>
                  <div className="text-xs font-bold mb-1 truncate" style={{ color: f.color }}>{f.id.toUpperCase()}</div>
                  <div className="text-lg font-bold font-mono" style={{ color: f.color }}>{pct}%</div>
                  <div className="text-xs" style={{ color: C.muted }}>{done}/{f.reqs.length} done</div>
                  <div className="h-1.5 rounded-full mt-1" style={{ backgroundColor: C.border }}>
                    <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, backgroundColor: f.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Per-framework checklists */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COMPLIANCE_FRAMEWORKS.map(f => (
            <div key={f.id} className="rounded-lg border p-3" style={{ backgroundColor: "#0d1117", borderColor: f.color + "25" }}>
              <div className="flex items-start justify-between mb-2 gap-2">
                <div>
                  <div className="text-xs font-bold" style={{ color: f.color }}>{f.name}</div>
                  <div className="text-xs" style={{ color: C.muted }}>{f.issuer}</div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="text-xs" style={{ color: C.muted }}>Audit:</span>
                  <input
                    type="date"
                    value={auditDates[f.id]}
                    onChange={e => setAuditDates(p => ({ ...p, [f.id]: e.target.value }))}
                    className="text-xs rounded border px-1.5 py-0.5"
                    style={{ backgroundColor: "#161b22", borderColor: C.border, color: C.text, outline: "none" }}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                {f.reqs.map(req => (
                  <label key={req.id} className="flex items-start gap-2 cursor-pointer group select-none"
                    onClick={() => onComplianceChange(req.id, !complianceChecks[req.id])}>
                    <div className="mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 transition-colors"
                      style={complianceChecks[req.id] ? { backgroundColor: f.color, borderColor: f.color } : { borderColor: "#484f58" }}>
                      {complianceChecks[req.id] && <span className="text-black text-xs leading-none font-bold">✓</span>}
                    </div>
                    <span className={`text-xs leading-relaxed ${complianceChecks[req.id] ? "line-through" : ""}`}
                      style={{ color: complianceChecks[req.id] ? C.muted : C.text }}>
                      {req.text}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// ROOT APP
// ═══════════════════════════════════════════════════════════════

const TABS = [
  { id: 0, label: "Resilience Dashboard", icon: "📊" },
  { id: 1, label: "Failure Simulator", icon: "💥" },
  { id: 2, label: "Recovery Planner", icon: "🔄" },
  { id: 3, label: "Pattern Analyzer", icon: "🏗️" },
  { id: 4, label: "BCP Planner", icon: "📋" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState(0);
  const [activeIncidents, setActiveIncidents] = useState(0);
  const [currentMTTR, setCurrentMTTR] = useState(0);

  // All compliance checks lifted to App so Tab 1 score includes them
  const allReqs = COMPLIANCE_FRAMEWORKS.flatMap(f => f.reqs);
  const [complianceChecks, setComplianceChecks] = useState(
    Object.fromEntries(allReqs.map(r => [r.id, false]))
  );

  const handleComplianceChange = useCallback((id, val) => {
    setComplianceChecks(p => ({ ...p, [id]: val }));
  }, []);

  const handleIncidentChange = useCallback((count) => {
    setActiveIncidents(count);
    if (count > 0) setCurrentMTTR(Math.floor(Math.random() * 8) + 3);
    else setCurrentMTTR(0);
  }, []);

  const totalReqs = allReqs.length;
  const totalChecked = Object.values(complianceChecks).filter(Boolean).length;
  const complianceScore = Math.round((totalChecked / totalReqs) * 100);

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.bg, color: C.text }}>
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b px-4 py-3" style={{ backgroundColor: "#0d1117", borderColor: "#21262d" }}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">🛡️</span>
              <h1 className="text-sm font-bold tracking-tight" style={{ color: C.cyan }}>FinTech Resilience Command Center</h1>
              {activeIncidents > 0 && (
                <span className="text-xs px-2 py-0.5 rounded-full font-bold pulse-dot" style={{ backgroundColor: C.red + "20", color: C.red }}>
                  ● INCIDENT ACTIVE
                </span>
              )}
            </div>
            <p className="text-xs ml-8" style={{ color: C.muted }}>
              Based on Battula (2025) — IRJMETS Vol.7 Issue 3, pp. 8003–8015
            </p>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap"
                style={{
                  backgroundColor: activeTab === tab.id ? C.cyan : "transparent",
                  color: activeTab === tab.id ? "#0d1117" : C.muted,
                  border: `1px solid ${activeTab === tab.id ? C.cyan : "#21262d"}`,
                }}>
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-5">
        {activeTab === 0 && <Tab1Dashboard activeIncidents={activeIncidents} currentMTTR={currentMTTR} complianceScore={complianceScore} />}
        {activeTab === 1 && <Tab2Simulator onIncidentChange={handleIncidentChange} />}
        {activeTab === 2 && <Tab3RecoveryPlanner />}
        {activeTab === 3 && <Tab4PatternAnalyzer />}
        {activeTab === 4 && <Tab5BCP complianceChecks={complianceChecks} onComplianceChange={handleComplianceChange} />}
      </main>

      {/* Footer */}
      <footer className="mt-10 border-t px-4 py-5 text-center" style={{ borderColor: "#21262d" }}>
        <p className="text-xs leading-relaxed" style={{ color: "#484f58" }}>
          Based on: Battula, S.T. (2025). Designing Resilient Fintech Systems: Building Disaster Recovery and Business Continuity into Scalable Web Applications.{" "}
          <em>International Research Journal of Modernization in Engineering Technology and Science (IRJMETS)</em>, 7(3), 8003–8015.{" "}
          DOI: 10.56726/IRJMETS70245
        </p>
        <p className="text-xs mt-1" style={{ color: "#30363d" }}>Built with React · Tailwind CSS · Recharts</p>
      </footer>
    </div>
  );
}
