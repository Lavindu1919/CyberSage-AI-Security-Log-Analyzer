
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || `API request failed: ${response.status}`
    );
  }

  return data;
}

// Retrieve analysis history.
export const getAnalyses = () => {
  return apiRequest('/analysis');
};

// Retrieve one analysis.
export const getAnalysisById = (id) => {
  return apiRequest(`/analysis/${id}`);
};

// Run a new analysis using the latest logs.
export const runAnalysis = () => {
  return apiRequest('/analysis/run', {
    method: 'POST',
    body: JSON.stringify({})
  });
};
