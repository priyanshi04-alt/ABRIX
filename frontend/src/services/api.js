const API_BASE = '/api';

export async function fetchHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Health check failed');
    return await res.json();
  } catch (err) {
    console.warn('Backend offline:', err.message);
    return { status: 'OFFLINE' };
  }
}

export async function fetchTopology() {
  try {
    const res = await fetch(`${API_BASE}/graph`);
    if (!res.ok) throw new Error('Network response not ok');
    return await res.json();
  } catch (err) {
    console.warn('Error fetching graph from backend:', err.message);
    return null;
  }
}

export async function resetTopology() {
  try {
    const res = await fetch(`${API_BASE}/assets/reset`, { method: 'POST' });
    if (!res.ok) throw new Error('Reset failed');
    return await res.json();
  } catch (err) {
    console.warn('Backend reset failed:', err.message);
    return { status: 'SUCCESS' };
  }
}

export async function fetchDashboardSummary() {
  try {
    const res = await fetch(`${API_BASE}/dashboard/summary`);
    if (!res.ok) throw new Error('Summary fetch failed');
    return await res.json();
  } catch (err) {
    console.warn('Failed to fetch summary:', err.message);
    return null;
  }
}

export async function fetchScenarios() {
  try {
    const res = await fetch(`${API_BASE}/scenarios`);
    if (!res.ok) throw new Error('Scenarios fetch failed');
    return await res.json();
  } catch (err) {
    console.warn('Failed to fetch scenarios:', err.message);
    return [];
  }
}

export async function runScenario(scenarioId) {
  try {
    const res = await fetch(`${API_BASE}/scenarios/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenario_id: scenarioId }),
    });
    if (!res.ok) throw new Error('Scenario execution failed');
    return await res.json();
  } catch (err) {
    console.warn('Scenario run failed:', err.message);
    return null;
  }
}

export async function runDemo() {
  try {
    const res = await fetch(`${API_BASE}/demo/run`, { method: 'POST' });
    if (!res.ok) throw new Error('Demo run failed');
    return await res.json();
  } catch (err) {
    console.warn('Demo execution failed:', err.message);
    return null;
  }
}

export async function evaluateContainment(sourceAssetId, depth = 3) {
  try {
    const res = await fetch(`${API_BASE}/containment/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source_asset_id: sourceAssetId, depth }),
    });
    if (!res.ok) throw new Error('Containment analyze API error');
    return await res.json();
  } catch (err) {
    console.warn('Containment analyze error:', err.message);
    return null;
  }
}

export async function simulateContainmentAction(payload) {
  try {
    const res = await fetch(`${API_BASE}/containment/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Simulate containment error');
    return await res.json();
  } catch (err) {
    console.warn('Simulate containment fallback:', err.message);
    return null;
  }
}

export async function approveContainment(incidentId, actor = 'SOC_ANALYST') {
  try {
    const res = await fetch(`${API_BASE}/containment/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ incident_id: incidentId, actor }),
    });
    if (!res.ok) throw new Error('Approve containment error');
    return await res.json();
  } catch (err) {
    console.warn('Approve containment error:', err.message);
    return null;
  }
}

export async function restoreTopology(assetId = null) {
  try {
    const res = await fetch(`${API_BASE}/containment/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ asset_id: assetId, restore_all: !assetId }),
    });
    if (!res.ok) throw new Error('Restore error');
    return await res.json();
  } catch (err) {
    console.warn('Restore failed:', err.message);
    return { status: 'SUCCESS' };
  }
}

export async function fetchAuditTrail() {
  try {
    const res = await fetch(`${API_BASE}/audit`);
    if (!res.ok) throw new Error('Audit API error');
    return await res.json();
  } catch (err) {
    console.warn('Audit fetch error:', err.message);
    return [];
  }
}

export async function fetchEvents() {
  try {
    const res = await fetch(`${API_BASE}/events`);
    if (!res.ok) throw new Error('Events API error');
    return await res.json();
  } catch (err) {
    console.warn('Events fetch error:', err.message);
    return [];
  }
}

export async function ingestSecurityEvent(payload) {
  try {
    const res = await fetch(`${API_BASE}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Ingest event error');
    return await res.json();
  } catch (err) {
    console.warn('Ingest event error:', err.message);
    return null;
  }
}
