let currentUser = null;
let map = null;
let vehicleMarkers = [];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  setupEventListeners();
});

// Check authentication
async function checkAuth() {
  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    
    if (data.authenticated) {
      currentUser = data.user;
      showMainScreen();
    } else {
      showAuthScreen();
    }
  } catch (error) {
    showAuthScreen();
  }
}

function showAuthScreen() {
  document.getElementById('auth-screen').classList.add('active');
  document.getElementById('main-screen').classList.remove('active');
}

function showMainScreen() {
  document.getElementById('auth-screen').classList.remove('active');
  document.getElementById('main-screen').classList.add('active');
  initializeMap();
  loadVehicles();
  loadCarbonStats();
  loadCrowdLevels();
  loadPreferences();
  loadFavorites();
  loadAdminDashboard();
}

// Event Listeners
function setupEventListeners() {
  // Auth tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`${tab}-form`).classList.add('active');
    });
  });

  // Login
  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    
    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      showMainScreen();
    } else {
      alert(data.error);
    }
  });

  // Register
  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    
    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      showMainScreen();
    } else {
      alert(data.error);
    }
  });

  // Logout
  document.getElementById('logout-btn').addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    currentUser = null;
    showAuthScreen();
  });

  // Navigation
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`${view}-view`).classList.add('active');
      
      if (view === 'map' && map) {
        setTimeout(() => map.invalidateSize(), 100);
      }
    });
  });

  // Map controls
  document.getElementById('refresh-vehicles').addEventListener('click', loadVehicles);

  // Route planning
  document.getElementById('plan-route-btn').addEventListener('click', planRouteEnhanced);

  // Chatbot
  document.getElementById('send-chat').addEventListener('click', sendChatMessage);
  document.getElementById('chat-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendChatMessage();
  });

  // Emergency SOS
  document.getElementById('send-sos').addEventListener('click', sendSOS);

  // Carbon tracking
  document.getElementById('log-trip-btn').addEventListener('click', logTrip);
  
  // Settings
  document.getElementById('save-settings-btn').addEventListener('click', savePreferences);
  document.getElementById('save-offline-btn').addEventListener('click', saveOfflineRoutes);
  
  // Admin tabs
  document.querySelectorAll('.admin-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const tab = btn.dataset.tab;
      if (tab === 'vehicles') loadAdminVehicles();
      else if (tab === 'alerts-mgmt') loadAdminAlerts();
      else if (tab === 'routes-mgmt') loadAdminRoutes();
      else if (tab === 'analytics') loadAdminAnalytics();
      else if (tab === 'heatmap') loadAdminHeatmap();
    });
  });
}

// Map Functions
function initializeMap() {
  if (map) return;
  
  map = L.map('map').setView([40.7128, -74.0060], 12);
  
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);
}

async function loadVehicles() {
  try {
    const res = await fetch('/api/tracking/vehicles');
    const data = await res.json();
    
    if (data.success) {
      // Clear existing markers
      vehicleMarkers.forEach(marker => map.removeLayer(marker));
      vehicleMarkers = [];
      
      // Add new markers
      data.vehicles.forEach(vehicle => {
        const icon = L.divIcon({
          html: `<div style="background: #667eea; color: white; padding: 5px 10px; border-radius: 20px; font-weight: bold;">${vehicle.vehicle_type}</div>`,
          className: 'vehicle-marker'
        });
        
        const marker = L.marker([vehicle.current_lat, vehicle.current_lng], { icon })
          .bindPopup(`
            <b>${vehicle.vehicle_number}</b><br>
            Route: ${vehicle.route_number} - ${vehicle.route_name}<br>
            Capacity: ${vehicle.capacity}
          `)
          .addTo(map);
        
        vehicleMarkers.push(marker);
      });
      
      document.getElementById('vehicle-count').textContent = data.vehicles.length;
    }
  } catch (error) {
    console.error('Error loading vehicles:', error);
  }
}

// Route Planning
async function planRoute() {
  const startPoint = document.getElementById('start-point').value;
  const endPoint = document.getElementById('end-point').value;
  const safetyFilter = document.getElementById('safety-filter').checked;
  
  if (!startPoint || !endPoint) {
    alert('Please enter both start and end points');
    return;
  }
  
  const res = await fetch('/api/routes/plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      startPoint, 
      endPoint, 
      minSafetyRating: safetyFilter ? 4.0 : 0 
    })
  });
  
  const data = await res.json();
  
  if (data.success) {
    displayRoutes(data.routes);
  }
}

function displayRoutes(routes) {
  const container = document.getElementById('routes-list');
  
  if (routes.length === 0) {
    container.innerHTML = '<p>No routes found. Try different locations.</p>';
    return;
  }
  
  container.innerHTML = routes.map(route => `
    <div class="route-card">
      <h3>${route.route_number} - ${route.route_name}</h3>
      <p>${route.start_point} → ${route.end_point}</p>
      <div class="route-info">
        <div>📏 ${route.distance_km} km</div>
        <div>⏱️ ${route.avg_duration_min} min</div>
        <div>⭐ ${route.safety_rating}/5.0</div>
      </div>
    </div>
  `).join('');
}

// Chatbot
async function sendChatMessage() {
  const input = document.getElementById('chat-input');
  const message = input.value.trim();
  
  if (!message) return;
  
  addChatMessage(message, 'user');
  input.value = '';
  
  const res = await fetch('/api/chatbot/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, userId: currentUser.id })
  });
  
  const data = await res.json();
  
  if (data.success) {
    addChatMessage(data.response, 'bot');
  }
}

function addChatMessage(text, sender) {
  const container = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = `message ${sender}`;
  div.textContent = text;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

// Carbon Tracking
async function loadCarbonStats() {
  const res = await fetch(`/api/carbon/stats/${currentUser.id}`);
  const data = await res.json();
  
  if (data.success) {
    const stats = data.stats;
    document.getElementById('carbon-stats').innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Total Trips</div>
        <div class="stat-value">${stats.total_trips || 0}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Distance Traveled</div>
        <div class="stat-value">${parseFloat(stats.total_distance || 0).toFixed(1)} km</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Carbon Saved</div>
        <div class="stat-value">${parseFloat(stats.total_carbon_saved || 0).toFixed(2)} kg</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Avg per Trip</div>
        <div class="stat-value">${parseFloat(stats.avg_carbon_per_trip || 0).toFixed(2)} kg</div>
      </div>
    `;
  }
}

async function logTrip() {
  const distance = prompt('Enter trip distance in km:');
  if (!distance) return;
  
  const res = await fetch('/api/carbon/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: currentUser.id,
      routeId: 1,
      distanceKm: parseFloat(distance),
      transportMode: 'bus'
    })
  });
  
  const data = await res.json();
  
  if (data.success) {
    alert(`Trip logged! You saved ${data.tracking.carbon_saved_kg.toFixed(2)} kg of CO2!`);
    loadCarbonStats();
  }
}

// Emergency SOS
async function sendSOS() {
  if (!confirm('Are you sure you want to send an emergency alert?')) return;
  
  const alertType = document.getElementById('alert-type').value;
  const description = document.getElementById('alert-description').value;
  
  // Get user location
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async (position) => {
      const res = await fetch('/api/emergency/alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          alertType,
          description
        })
      });
      
      const data = await res.json();
      
      if (data.success) {
        alert('🚨 Emergency alert sent! Help is on the way.');
        document.getElementById('alert-description').value = '';
        loadAlertHistory();
      }
    });
  } else {
    alert('Geolocation is not supported by your browser');
  }
}

async function loadAlertHistory() {
  const res = await fetch(`/api/emergency/alerts/${currentUser.id}`);
  const data = await res.json();
  
  if (data.success && data.alerts.length > 0) {
    document.getElementById('alerts-history').innerHTML = `
      <h3>Recent Alerts</h3>
      ${data.alerts.map(alert => `
        <div class="alert-card">
          <strong>${alert.alert_type}</strong> - ${alert.status}<br>
          ${alert.description}<br>
          <small>${new Date(alert.created_at).toLocaleString()}</small>
        </div>
      `).join('')}
    `;
  }
}
