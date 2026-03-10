// Enhanced features for the Public Transport System
let userPreferences = {};

// Load crowd levels
async function loadCrowdLevels() {
  try {
    const res = await fetch('/api/crowd/current');
    const data = await res.json();
    
    if (data.success) {
      const container = document.getElementById('crowd-levels');
      container.innerHTML = data.crowdData.map(route => `
        <div class="crowd-item">
          <span>${route.route_number} - ${route.route_name}</span>
          <span class="crowd-badge ${route.crowd_level}">${route.crowd_level.toUpperCase()}</span>
        </div>
      `).join('');
    }
  } catch (error) {
    console.error('Error loading crowd levels:', error);
  }
}

// Enhanced route planning with women-safe mode
async function planRouteEnhanced() {
  const startPoint = document.getElementById('start-point').value;
  const endPoint = document.getElementById('end-point').value;
  const safetyFilter = document.getElementById('safety-filter').checked;
  const womenSafeMode = document.getElementById('women-safe-mode').checked;
  const preference = document.querySelector('input[name="preference"]:checked').value;
  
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
      minSafetyRating: safetyFilter ? 4.0 : 0,
      womenSafeMode,
      preferCheapest: preference === 'cheapest',
      preferFastest: preference === 'fastest'
    })
  });
  
  const data = await res.json();
  
  if (data.success) {
    displayRoutesEnhanced(data.routes);
  }
}

function displayRoutesEnhanced(routes) {
  const container = document.getElementById('routes-list');
  
  if (routes.length === 0) {
    container.innerHTML = '<p>No routes found. Try different locations or adjust filters.</p>';
    return;
  }
  
  container.innerHTML = routes.map(route => `
    <div class="route-card">
      <h3>
        ${route.route_number} - ${route.route_name}
        ${route.is_monitored ? '<span class="monitored-badge">✓ Monitored</span>' : ''}
        ${route.women_safe_rating >= 4.5 ? '<span class="women-safe-badge">👩 Women-Safe</span>' : ''}
      </h3>
      <p>${route.start_point} → ${route.end_point}</p>
      <div class="route-info">
        <div>📏 ${route.distance_km} km</div>
        <div>⏱️ ${route.avg_duration_min} min</div>
        <div>💰 Rs. ${route.fare_pkr}</div>
        <div>⭐ ${route.safety_rating}/5.0</div>
        <div>🛡️ ${route.women_safe_rating}/5.0</div>
        <div class="crowd-badge ${route.crowd_level}">${route.crowd_level}</div>
      </div>
      <p style="font-size: 12px; color: #666; margin-top: 10px;">
        Peak hours: ${route.peak_hours || 'N/A'}
      </p>
      <button class="btn-secondary" onclick="addToFavorites(${route.id})">⭐ Add to Favorites</button>
    </div>
  `).join('');
}

// Add to favorites
async function addToFavorites(routeId) {
  if (!currentUser) return;
  
  const res = await fetch('/api/preferences/favorites', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: currentUser.id, routeId })
  });
  
  const data = await res.json();
  if (data.success) {
    alert('Route added to favorites!');
    loadFavorites();
  }
}

// Load favorites
async function loadFavorites() {
  if (!currentUser) return;
  
  const res = await fetch(`/api/preferences/favorites/${currentUser.id}`);
  const data = await res.json();
  
  if (data.success) {
    const container = document.getElementById('favorite-routes-list');
    if (data.favorites.length === 0) {
      container.innerHTML = '<p>No favorite routes yet</p>';
      return;
    }
    
    container.innerHTML = data.favorites.map(route => `
      <div class="route-card" style="margin-bottom: 10px;">
        <strong>${route.route_number} - ${route.route_name}</strong>
        <button class="action-btn delete" onclick="removeFavorite(${route.id})">Remove</button>
      </div>
    `).join('');
  }
}

async function removeFavorite(routeId) {
  await fetch(`/api/preferences/favorites/${currentUser.id}/${routeId}`, { method: 'DELETE' });
  loadFavorites();
}

// Load user preferences
async function loadPreferences() {
  if (!currentUser) return;
  
  const res = await fetch(`/api/preferences/${currentUser.id}`);
  const data = await res.json();
  
  if (data.success) {
    userPreferences = data.preferences;
    
    // Apply preferences to UI
    document.getElementById('women-safe-toggle').checked = userPreferences.enable_women_safe_mode;
    document.getElementById('notifications-toggle').checked = userPreferences.notification_enabled;
    document.getElementById('language-select').value = userPreferences.preferred_language || 'en';
    document.getElementById('emergency-contact').value = userPreferences.emergency_contact || '';
  }
}

// Save preferences
async function savePreferences() {
  if (!currentUser) return;
  
  const preferences = {
    enableWomenSafeMode: document.getElementById('women-safe-toggle').checked,
    notificationEnabled: document.getElementById('notifications-toggle').checked,
    preferredLanguage: document.getElementById('language-select').value,
    emergencyContact: document.getElementById('emergency-contact').value
  };
  
  const res = await fetch(`/api/preferences/${currentUser.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(preferences)
  });
  
  const data = await res.json();
  if (data.success) {
    alert('Settings saved successfully!');
  }
}

// Save routes for offline
async function saveOfflineRoutes() {
  if (!currentUser) return;
  
  const res = await fetch('/api/routes');
  const data = await res.json();
  
  if (data.success) {
    localStorage.setItem('offlineRoutes', JSON.stringify(data.routes));
    
    await fetch('/api/preferences/offline/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, routes: data.routes })
    });
    
    alert('Routes saved for offline access!');
  }
}

// Admin Dashboard Functions
async function loadAdminDashboard() {
  const res = await fetch('/api/admin/dashboard/stats');
  const data = await res.json();
  
  if (data.success) {
    const stats = data.stats;
    document.getElementById('admin-stats').innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Total Users</div>
        <div class="stat-value">${stats.totalUsers}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Active Vehicles</div>
        <div class="stat-value">${stats.activeVehicles}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Routes</div>
        <div class="stat-value">${stats.totalRoutes}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Active Alerts</div>
        <div class="stat-value">${stats.activeAlerts}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Today's Trips</div>
        <div class="stat-value">${stats.todayTrips}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Carbon Saved (kg)</div>
        <div class="stat-value">${stats.totalCarbonSaved}</div>
      </div>
    `;
  }
}

async function loadAdminVehicles() {
  const res = await fetch('/api/admin/vehicles');
  const data = await res.json();
  
  if (data.success) {
    document.getElementById('admin-content').innerHTML = `
      <h3>Vehicle Management</h3>
      <table class="admin-table">
        <thead>
          <tr>
            <th>Vehicle Number</th>
            <th>Type</th>
            <th>Route</th>
            <th>Capacity</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${data.vehicles.map(v => `
            <tr>
              <td>${v.vehicle_number}</td>
              <td>${v.vehicle_type}</td>
              <td>${v.route_number || 'N/A'}</td>
              <td>${v.capacity}</td>
              <td>${v.status}</td>
              <td>
                <button class="action-btn edit">Edit</button>
                <button class="action-btn delete">Delete</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }
}

async function loadAdminAlerts() {
  const res = await fetch('/api/admin/alerts');
  const data = await res.json();
  
  if (data.success) {
    document.getElementById('admin-content').innerHTML = `
      <h3>Emergency Alerts Management</h3>
      <table class="admin-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Type</th>
            <th>Description</th>
            <th>Status</th>
            <th>Time</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${data.alerts.map(a => `
            <tr>
              <td>${a.username}</td>
              <td>${a.alert_type}</td>
              <td>${a.description || 'N/A'}</td>
              <td>${a.status}</td>
              <td>${new Date(a.created_at).toLocaleString()}</td>
              <td>
                <button class="action-btn edit" onclick="resolveAlert(${a.id})">Resolve</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }
}

async function resolveAlert(alertId) {
  await fetch(`/api/emergency/alerts/${alertId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'resolved' })
  });
  loadAdminAlerts();
}

// Check online/offline status
window.addEventListener('online', () => {
  const indicator = document.querySelector('.offline-indicator');
  if (indicator) indicator.remove();
});

window.addEventListener('offline', () => {
  const indicator = document.createElement('div');
  indicator.className = 'offline-indicator';
  indicator.textContent = '📵 Offline Mode - Limited features available';
  document.body.appendChild(indicator);
});

// Export functions to global scope
window.planRouteEnhanced = planRouteEnhanced;
window.addToFavorites = addToFavorites;
window.removeFavorite = removeFavorite;
window.savePreferences = savePreferences;
window.saveOfflineRoutes = saveOfflineRoutes;
window.loadAdminDashboard = loadAdminDashboard;
window.loadAdminVehicles = loadAdminVehicles;
window.loadAdminAlerts = loadAdminAlerts;
window.resolveAlert = resolveAlert;
window.loadCrowdLevels = loadCrowdLevels;
window.loadFavorites = loadFavorites;
window.loadPreferences = loadPreferences;
