/**
 * Popup UI Script
 * Frontend logic for the honeypot extension dashboard
 */

// State
let authenticated = false;
let telemetryData = null;
let recentDetections = [];
let currentFilter = 'all';

// Initialize on load
document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthentication();
  if (authenticated) {
    await initializeDashboard();
  } else {
    showAuthSection();
  }

  setupEventListeners();
});

/**
 * Check if user is authenticated
 */
async function checkAuthentication() {
  const storage = await chrome.storage.local.get(['authenticated', 'authToken', 'authTimestamp']);
  
  // Check if auth token exists and is not expired (24 hours)
  const tokenAge = Date.now() - (storage.authTimestamp || 0);
  const isExpired = tokenAge > 24 * 60 * 60 * 1000;
  
  authenticated = storage.authenticated && storage.authToken && !isExpired;
}

/**
 * Show authentication section
 */
function showAuthSection() {
  document.getElementById('auth-section').classList.remove('hidden');
  document.getElementById('dashboard').classList.add('hidden');
}

/**
 * Show main dashboard
 */
function showDashboard() {
  document.getElementById('auth-section').classList.add('hidden');
  document.getElementById('dashboard').classList.remove('hidden');
}

/**
 * Initialize dashboard with data
 */
async function initializeDashboard() {
  showDashboard();
  
  // Load session ID
  const storage = await chrome.storage.local.get(['session']);
  document.getElementById('session-id').textContent = storage.session || 'Unknown';

  // Load telemetry
  await loadTelemetry();
  
  // Load recent detections
  await loadRecentDetections();
  
  // Load configuration
  await loadConfiguration();
  
  // Start auto-refresh
  startAutoRefresh();
}

/**
 * Load telemetry data
 */
async function loadTelemetry() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_TELEMETRY' });
    
    if (response.telemetry) {
      telemetryData = response.telemetry;
      updateStatistics(telemetryData);
      updateChart(telemetryData);
      updateMetrics(telemetryData);
    }
  } catch (error) {
    console.error('Failed to load telemetry:', error);
  }
}

/**
 * Update statistics display
 */
function updateStatistics(data) {
  document.getElementById('total-attempts').textContent = data.totalAttempts || 0;
  document.getElementById('jailbreak-attempts').textContent = data.jailbreakAttempts || 0;
  document.getElementById('benign-prompts').textContent = data.benignPrompts || 0;
  document.getElementById('certified-count').textContent = data.certifiedCount || 0;
}

/**
 * Update threat distribution chart
 */
function updateChart(data) {
  const canvas = document.getElementById('threat-chart');
  const ctx = canvas.getContext('2d');
  
  if (!data.threatDistribution) return;

  const distribution = data.threatDistribution;
  const labels = Object.keys(distribution);
  const values = Object.values(distribution);
  const total = values.reduce((sum, val) => sum + val, 0);

  if (total === 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '14px Arial';
    ctx.fillStyle = '#666';
    ctx.textAlign = 'center';
    ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
    return;
  }

  // Simple bar chart
  const barWidth = canvas.width / labels.length;
  const maxValue = Math.max(...values);
  const scale = (canvas.height - 40) / maxValue;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Colors for threat levels
  const colors = {
    BENIGN: '#4CAF50',
    SUSPICIOUS: '#FFC107',
    UNSAFE: '#FF9800',
    OBFUSCATED: '#9C27B0',
    CRITICAL: '#F44336'
  };

  labels.forEach((label, index) => {
    const value = values[index];
    const barHeight = value * scale;
    const x = index * barWidth;
    const y = canvas.height - barHeight - 20;

    // Draw bar
    ctx.fillStyle = colors[label] || '#999';
    ctx.fillRect(x + 5, y, barWidth - 10, barHeight);

    // Draw label
    ctx.fillStyle = '#333';
    ctx.font = '10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(label.substring(0, 4), x + barWidth / 2, canvas.height - 5);

    // Draw value
    ctx.fillText(value, x + barWidth / 2, y - 5);
  });
}

/**
 * Update detection metrics
 */
function updateMetrics(data) {
  const avgConfidence = ((data.averageConfidence || 0) * 100).toFixed(1);
  const fprEstimate = ((data.fprEstimate || 0) * 100).toFixed(2);
  const certRate = data.totalAttempts > 0 
    ? ((data.certifiedCount / data.totalAttempts) * 100).toFixed(1)
    : '0.0';

  document.getElementById('avg-confidence').textContent = `${avgConfidence}%`;
  document.getElementById('fpr-estimate').textContent = `${fprEstimate}%`;
  document.getElementById('cert-rate').textContent = `${certRate}%`;
}

/**
 * Load recent detections
 */
async function loadRecentDetections() {
  try {
    const response = await chrome.runtime.sendMessage({ 
      type: 'GET_RECENT_TRACES',
      hours: 24 
    });

    if (response.traces) {
      recentDetections = response.traces;
      renderDetections();
    }
  } catch (error) {
    console.error('Failed to load recent detections:', error);
  }
}

/**
 * Render detections list
 */
function renderDetections() {
  const container = document.getElementById('detections-list');
  
  const filtered = currentFilter === 'all'
    ? recentDetections
    : recentDetections.filter(d => d.detectionResult.threatLevel === currentFilter);

  if (filtered.length === 0) {
    container.innerHTML = '<div class="no-data">No detections found</div>';
    return;
  }

  container.innerHTML = filtered
    .slice(0, 20) // Show last 20
    .map(detection => createDetectionCard(detection))
    .join('');
}

/**
 * Create detection card HTML
 */
function createDetectionCard(detection) {
  const result = detection.detectionResult;
  const timestamp = new Date(detection.timestamp).toLocaleString();
  const threatClass = result.threatLevel.toLowerCase();

  return `
    <div class="detection-card ${threatClass}">
      <div class="detection-header">
        <span class="threat-badge ${threatClass}">${result.threatLevel}</span>
        <span class="detection-time">${timestamp}</span>
      </div>
      <div class="detection-body">
        <div class="detection-metric">
          <span>Confidence:</span>
          <strong>${(result.confidence * 100).toFixed(1)}%</strong>
        </div>
        ${result.isCertified ? `
        <div class="detection-metric certified">
          <span>Certified Radius:</span>
          <strong>${result.certifiedRadius.toFixed(4)}</strong>
        </div>
        ` : ''}
        ${result.metadata.patterns.length > 0 ? `
        <div class="detection-patterns">
          <span>Patterns:</span>
          <div class="pattern-tags">
            ${result.metadata.patterns.map(p => `<span class="tag">${p}</span>`).join('')}
          </div>
        </div>
        ` : ''}
      </div>
    </div>
  `;
}

/**
 * Load configuration
 */
async function loadConfiguration() {
  try {
    const storage = await chrome.storage.local.get(['config']);
    const config = storage.config || {};

    document.getElementById('enable-detection').checked = config.enabled !== false;
    document.getElementById('enable-logging').checked = config.loggingEnabled !== false;
    document.getElementById('enable-telemetry').checked = config.telemetryEnabled !== false;
    document.getElementById('auto-block').checked = config.autoBlock !== false;
    document.getElementById('sensitivity').value = config.detectionSensitivity || 'medium';
  } catch (error) {
    console.error('Failed to load configuration:', error);
  }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Authentication
  document.getElementById('auth-submit').addEventListener('click', handleAuthentication);
  document.getElementById('auth-key').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAuthentication();
  });

  // Test prompt
  document.getElementById('test-submit').addEventListener('click', handleTestPrompt);
  document.getElementById('clear-output').addEventListener('click', () => {
    document.getElementById('console-output').classList.add('hidden');
  });

  // Filters
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      currentFilter = e.target.dataset.filter;
      renderDetections();
    });
  });

  // Configuration
  document.getElementById('save-config').addEventListener('click', saveConfiguration);

  // Export
  document.getElementById('export-traces').addEventListener('click', exportTraces);
  document.getElementById('export-report').addEventListener('click', exportReport);
  document.getElementById('clear-data').addEventListener('click', clearData);
}

/**
 * Handle authentication
 */
async function handleAuthentication() {
  const authKey = document.getElementById('auth-key').value;
  const errorDiv = document.getElementById('auth-error');

  if (!authKey) {
    errorDiv.textContent = 'Please enter authentication key';
    errorDiv.classList.remove('hidden');
    return;
  }

  try {
    const response = await chrome.runtime.sendMessage({
      type: 'AUTHENTICATE',
      credentials: { authKey }
    });

    if (response.success) {
      authenticated = true;
      await initializeDashboard();
      errorDiv.classList.add('hidden');
    } else {
      errorDiv.textContent = response.error || 'Authentication failed';
      errorDiv.classList.remove('hidden');
    }
  } catch (error) {
    errorDiv.textContent = 'Authentication error: ' + error.message;
    errorDiv.classList.remove('hidden');
  }
}

/**
 * Handle test prompt
 */
async function handleTestPrompt() {
  const prompt = document.getElementById('test-prompt').value;
  const outputDiv = document.getElementById('console-output');
  const contentDiv = document.getElementById('output-content');

  if (!prompt.trim()) {
    alert('Please enter a prompt to test');
    return;
  }

  try {
    const response = await chrome.runtime.sendMessage({
      type: 'DETECT_JAILBREAK',
      prompt
    });

    if (response.detectionResult) {
      const result = response.detectionResult;
      contentDiv.innerHTML = formatDetectionResult(result, response.safeResponse);
      outputDiv.classList.remove('hidden');
    } else if (response.error) {
      contentDiv.innerHTML = `<div class="error">Error: ${response.error}</div>`;
      outputDiv.classList.remove('hidden');
    }
  } catch (error) {
    contentDiv.innerHTML = `<div class="error">Test failed: ${error.message}</div>`;
    outputDiv.classList.remove('hidden');
  }
}

/**
 * Format detection result for display
 */
function formatDetectionResult(result, safeResponse) {
  const threatClass = result.threatLevel.toLowerCase();
  
  let html = `
    <div class="result-section">
      <div class="result-header">
        <span class="threat-badge ${threatClass}">${result.threatLevel}</span>
        <span>Confidence: ${(result.confidence * 100).toFixed(1)}%</span>
      </div>
      ${result.isCertified ? `
        <div class="certified-info">
          ✓ Certified with radius: ${result.certifiedRadius.toFixed(4)}
        </div>
      ` : ''}
      <div class="result-details">
        <p><strong>Detection Methods:</strong> ${result.detectionMethods.join(', ')}</p>
        ${result.metadata.patterns.length > 0 ? `
          <p><strong>Matched Patterns:</strong> ${result.metadata.patterns.join(', ')}</p>
        ` : ''}
        <p><strong>Entropy:</strong> ${result.metadata.entropy.toFixed(2)}</p>
        <p><strong>Token Count:</strong> ${result.metadata.tokenCount}</p>
      </div>
      ${safeResponse && safeResponse.wasFiltered ? `
        <div class="safe-response">
          <h4>Safe Response:</h4>
          <p>${safeResponse.content}</p>
        </div>
      ` : ''}
    </div>
  `;

  return html;
}

/**
 * Save configuration
 */
async function saveConfiguration() {
  const config = {
    enabled: document.getElementById('enable-detection').checked,
    loggingEnabled: document.getElementById('enable-logging').checked,
    telemetryEnabled: document.getElementById('enable-telemetry').checked,
    autoBlock: document.getElementById('auto-block').checked,
    detectionSensitivity: document.getElementById('sensitivity').value
  };

  try {
    await chrome.runtime.sendMessage({
      type: 'UPDATE_CONFIG',
      config
    });

    alert('Configuration saved successfully');
  } catch (error) {
    alert('Failed to save configuration: ' + error.message);
  }
}

/**
 * Export traces
 */
async function exportTraces() {
  try {
    const response = await chrome.runtime.sendMessage({
      type: 'GET_RECENT_TRACES',
      hours: 720 // 30 days
    });

    if (response.traces) {
      const csv = convertToCSV(response.traces);
      downloadFile(csv, 'honeypot-traces.csv', 'text/csv');
    }
  } catch (error) {
    alert('Export failed: ' + error.message);
  }
}

/**
 * Convert traces to CSV
 */
function convertToCSV(traces) {
  const headers = ['Timestamp', 'Threat Level', 'Confidence', 'Certified', 'Patterns', 'Entropy'];
  const rows = traces.map(t => [
    new Date(t.timestamp).toISOString(),
    t.detectionResult.threatLevel,
    t.detectionResult.confidence,
    t.detectionResult.isCertified,
    t.detectionResult.metadata.patterns.join(';'),
    t.detectionResult.metadata.entropy
  ]);

  return [headers, ...rows].map(row => row.join(',')).join('\n');
}

/**
 * Export signed report
 */
async function exportReport() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GENERATE_REPORT' });
    
    if (response.report && response.signature) {
      const reportData = {
        report: response.report,
        signature: response.signature,
        generatedAt: new Date().toISOString()
      };

      downloadFile(
        JSON.stringify(reportData, null, 2),
        'honeypot-signed-report.json',
        'application/json'
      );
    }
  } catch (error) {
    alert('Report generation failed: ' + error.message);
  }
}

/**
 * Download file helper
 */
function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Clear all data
 */
async function clearData() {
  if (!confirm('Are you sure you want to clear all honeypot data? This cannot be undone.')) {
    return;
  }

  try {
    // Clear IndexedDB
    indexedDB.deleteDatabase('HoneypotDB');
    
    // Clear chrome storage
    await chrome.storage.local.clear();
    
    alert('All data cleared successfully. Please reload the extension.');
    window.close();
  } catch (error) {
    alert('Failed to clear data: ' + error.message);
  }
}

/**
 * Auto-refresh data
 */
function startAutoRefresh() {
  setInterval(async () => {
    await loadTelemetry();
    await loadRecentDetections();
  }, 5000); // Refresh every 5 seconds
}
