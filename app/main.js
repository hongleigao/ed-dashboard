/**
 * NB Emergency Department Visit Duration - Core Application Logic
 */

// Configuration - UPDATED with verified fields from API
const API_URL = 'https://services7.arcgis.com/BuriUAtfp8cZMlDt/arcgis/rest/services/dev_waittimes_exb_hfl_6da46_c5905_9256e/FeatureServer/0/query?f=json&where=1%3D1&outFields=hospital_name,fr_hospital_name,ed_wait_range,fr_ed_wait_range,ED_Volume_string,opening_hours,region,fr_region&returnGeometry=true&outSR=4326';
const NB_CENTER = [46.5653, -66.4619]; 
const REFRESH_INTERVAL = 5 * 60 * 1000; 

// State
const AppState = {
    status: 'IDLE', // 'IDLE', 'LOADING', 'SUCCESS', 'ERROR'
    lastError: null,
    lastUpdated: null,
    data: [],
    filteredData: []
};

let map;
let hospitalMarkers = [];

// Sanitization Pipeline (Task 2)
function sanitizeHospitalData(features) {
    return features
        .filter(f => f.attributes.hospital_name) // Tier 1: Must have a name
        .map(f => {
            const attr = f.attributes;
            const geom = f.geometry || {};
            
            // Check for valid coordinates (not 0,0)
            const hasValidCoord = geom.x && geom.y && Math.abs(geom.x) > 0.01 && Math.abs(geom.y) > 0.01;
            
            // Normalize Wait Time (Tier 3: Check at Facility)
            const rawWaitEn = attr.ed_wait_range || "";
            const isBrokenWait = !rawWaitEn || rawWaitEn === "-" || rawWaitEn === "N/A" || rawWaitEn.toLowerCase().includes("available");
            
            return {
                id: attr.hospital_name,
                name_en: attr.hospital_name,
                name_fr: attr.fr_hospital_name || attr.hospital_name,
                wait_en: isBrokenWait ? "Check at Facility" : rawWaitEn,
                wait_fr: isBrokenWait ? "Vérifiez sur place" : attr.fr_ed_wait_range,
                volume: (attr.ED_Volume_string && attr.ED_Volume_string !== "-") ? attr.ED_Volume_string : '0',
                hours: attr.opening_hours || 'N/A',
                zone_en: attr.region || 'Unknown Zone',
                zone_fr: attr.fr_region || 'Zone inconnue',
                lat: hasValidCoord ? geom.y : null,
                lng: hasValidCoord ? geom.x : null,
                isBroken: !hasValidCoord || isBrokenWait
            };
        });
}

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    console.log("Health Atlas Initializing...");
    
    // 1. Initialize Infrastructure
    initMap();
    setupSearch();
    
    // 2. Initial Data Fetch
    await fetchData();
    
    // 3. Set up Refresh Cycle
    setInterval(fetchData, REFRESH_INTERVAL);
});

function initMap() {
    try {
        map = L.map('map', {
            center: NB_CENTER,
            zoom: 7,
            zoomControl: false,
            attributionControl: false
        });

        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 19
        }).addTo(map);
        
        console.log("Map initialized successfully.");
    } catch (e) {
        console.error("Map initialization failed:", e);
        showError("Failed to initialize map. Please check your internet connection.");
    }
}

// Global Zoom Functions
window.zoomIn = () => map.zoomIn();
window.zoomOut = () => map.zoomOut();

async function fetchData() {
    console.log("Fetching facility data from:", API_URL);
    AppState.status = 'LOADING';
    updateSyncDisplay();
    
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
        
        const json = await response.json();
        if (json.error) throw new Error(json.error.message || "ArcGIS API Error");
        
        if (json.features) {
            console.log(`Successfully fetched ${json.features.length} facilities.`);
            
            // Apply Sanitization (Task 2)
            AppState.data = sanitizeHospitalData(json.features);
            AppState.filteredData = [...AppState.data];
            AppState.status = 'SUCCESS';
            
            renderUI();
        } else {
            throw new Error("Invalid response format: No features found.");
        }
    } catch (error) {
        console.error('Data Fetch Error:', error);
        AppState.status = 'ERROR';
        AppState.lastError = error.message;
        
        renderUI();
    }
}

function updateSyncDisplay() {
    const syncText = document.getElementById('sync-text');
    const syncDot = document.getElementById('sync-dot');
    if (!syncText || !syncDot) return;

    const pingEl = syncDot.querySelector('span:first-child');
    const dotEl = syncDot.querySelector('span:last-child');
    
    if (AppState.status === 'LOADING') {
        syncText.textContent = "Syncing...";
        if (pingEl) pingEl.className = "animate-spin absolute inline-flex h-full w-full rounded-full bg-primary opacity-75";
        if (dotEl) dotEl.className = "relative inline-flex rounded-full h-2 w-2 bg-primary";
    } else if (AppState.status === 'ERROR') {
        if (AppState.data.length > 0) {
            syncText.textContent = "Connection Lost - Using Cached Data";
            if (pingEl) pingEl.className = "hidden";
            if (dotEl) dotEl.className = "relative inline-flex rounded-full h-2 w-2 bg-amber-500";
        } else {
            syncText.textContent = "Sync Failed";
            if (pingEl) pingEl.className = "hidden";
            if (dotEl) dotEl.className = "relative inline-flex rounded-full h-2 w-2 bg-error";
        }
    } else if (AppState.status === 'SUCCESS') {
        syncText.textContent = "Live Sync Active";
        if (pingEl) pingEl.className = "animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75";
        if (dotEl) dotEl.className = "relative inline-flex rounded-full h-2 w-2 bg-emerald-500";
    }
    
    updateLastUpdateTime();
}

function renderUI() {
    const listContainer = document.getElementById('hospital-list');
    const errorState = document.getElementById('error-state');
    const loadingState = document.getElementById('list-loading');
    
    // Always update sync display based on current AppState
    updateSyncDisplay();

    // Reset Visibility
    if (errorState) errorState.classList.add('hidden');
    if (loadingState) loadingState.classList.add('hidden');
    listContainer.classList.remove('hidden');

    if (AppState.status === 'LOADING' && AppState.data.length === 0) {
        if (loadingState) loadingState.classList.remove('hidden');
    } else if (AppState.status === 'ERROR' && AppState.data.length === 0) {
        if (errorState) errorState.classList.remove('hidden');
    } else {
        renderList();
        renderMarkers();
    }
}

function renderList() {
    const listContainer = document.getElementById('hospital-list');
    const loading = document.getElementById('list-loading');
    if (loading) loading.classList.add('hidden');
    
    listContainer.innerHTML = '';
    
    AppState.filteredData.forEach(hospital => {
        const level = getWaitLevel(hospital.wait_en);
        const statusClass = `status-border-${level}`;
        const brokenClass = hospital.isBroken ? 'card-broken opacity-80' : 'cursor-pointer hover:shadow-md active:scale-[0.98]';
        
        const card = document.createElement('div');
        card.className = `bg-white p-4 rounded-xl shadow-sm border-l-4 ${statusClass} ${brokenClass} transition-all group animate-in`;
        card.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <h4 class="font-bold text-sm text-primary group-hover:text-primary-container transition-colors leading-tight pr-4">${hospital.name_en}</h4>
                <span class="text-[9px] font-bold px-2 py-0.5 rounded-full bg-surface-container-highest uppercase shrink-0">${hospital.volume} patients</span>
            </div>
            <div class="grid grid-cols-2 gap-2 mt-3">
                <div class="flex flex-col">
                    <span class="text-[9px] uppercase font-bold text-on-surface-variant opacity-70">Wait Time</span>
                    <span class="text-sm font-extrabold ${getWaitTextColor(level)}">${hospital.isBroken ? 'Check at Facility' : hospital.wait_en}</span>
                </div>
                <div class="flex flex-col text-right">
                    <span class="text-[9px] uppercase font-bold text-on-surface-variant opacity-70">Status</span>
                    <span class="text-[10px] font-bold uppercase ${getWaitTextColor(level)}">${hospital.isBroken ? 'OFFLINE' : level}</span>
                </div>
            </div>
            <div class="mt-2 pt-2 border-t border-outline-variant/5 flex items-center justify-between">
                 <span class="text-[10px] text-on-surface-variant italic truncate mr-2">${hospital.hours}</span>
                 ${!hospital.isBroken ? '<span class="material-symbols-outlined text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">arrow_forward</span>' : ''}
            </div>
        `;
        
        if (!hospital.isBroken) {
            card.onclick = () => selectHospital(hospital);
        }
        listContainer.appendChild(card);
    });

    if (AppState.filteredData.length === 0) {
        listContainer.innerHTML = '<p class="text-center text-xs text-on-surface-variant mt-10">No hospitals found matching your search.</p>';
    }
}

function renderMarkers() {
    hospitalMarkers.forEach(m => m.remove());
    hospitalMarkers = [];

    AppState.filteredData.forEach(hospital => {
        // Skip hospitals without coordinates or invalid coordinates
        if (!hospital.lat || !hospital.lng) return;

        const level = getWaitLevel(hospital.wait_en);
        const customIcon = L.divIcon({
            className: 'hospital-marker',
            html: `<div class="marker-orb status-${level}" id="marker-${hospital.name_en.replace(/\s+/g, '-')}"></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        const marker = L.marker([hospital.lat, hospital.lng], { icon: customIcon }).addTo(map);
        
        const tooltipContent = `
            <div class="custom-tooltip">
                <div class="tooltip-name">${hospital.name_en}</div>
                <div class="tooltip-row"><span>Waiting:</span> <span class="tooltip-val">${hospital.volume}</span></div>
                <div class="tooltip-row"><span>Est. Wait:</span> <span class="tooltip-val">${hospital.wait_en}</span></div>
                <div class="tooltip-row"><span>Hours:</span> <span class="tooltip-val">${hospital.hours}</span></div>
            </div>
        `;
        marker.bindTooltip(tooltipContent, {
            direction: 'top',
            offset: [0, -10],
            opacity: 1
        });

        marker.on('click', () => selectHospital(hospital));
        hospitalMarkers.push(marker);
    });
}

// Mobile View Toggling
window.toggleMobileView = () => {
    const body = document.body;
    const isListView = body.classList.contains('view-list');
    const icon = document.getElementById('toggle-icon');
    const text = document.getElementById('toggle-text');
    const legend = document.getElementById('map-legend');
    
    if (isListView) {
        body.classList.replace('view-list', 'view-map');
        if (icon) icon.textContent = 'list';
        if (text) text.textContent = 'Show List';
        if (legend) legend.classList.remove('opacity-0', 'pointer-events-none');
    } else {
        body.classList.replace('view-map', 'view-list');
        if (icon) icon.textContent = 'map';
        if (text) text.textContent = 'Show Map';
        if (legend) legend.classList.add('opacity-0', 'pointer-events-none');
    }
    
    // Invalidate map size after transition to fix rendering issues
    setTimeout(() => map.invalidateSize(), 300);
};

function selectHospital(hospital) {
    showHospitalDetails(hospital);
    
    // Highlight marker
    document.querySelectorAll('.marker-orb').forEach(o => o.classList.remove('active'));
    const orb = document.querySelector(`#marker-${hospital.name_en.replace(/\s+/g, '-')}`);
    if (orb) orb.classList.add('active');
    
    if (hospital.lat && hospital.lng) {
        // Switch to map view on mobile if selecting a hospital
        if (window.innerWidth <= 768 && document.body.classList.contains('view-list')) {
            window.toggleMobileView();
        }
        map.flyTo([hospital.lat, hospital.lng], 13);
    }
}

function showHospitalDetails(hospital) {
    const panel = document.getElementById('detail-panel');
    const info = document.getElementById('hospital-info');
    const defaultMsg = document.getElementById('default-msg');
    const footer = document.getElementById('panel-footer');

    document.getElementById('hospital-name-en').textContent = hospital.name_en;
    document.getElementById('hospital-name-fr').textContent = hospital.name_fr;
    document.getElementById('zone-en').textContent = hospital.zone_en;
    document.getElementById('zone-fr').textContent = hospital.zone_fr;
    document.getElementById('wait-time').textContent = hospital.wait_en;
    document.getElementById('patient-count').textContent = hospital.volume;
    document.getElementById('hours').textContent = hospital.hours;

    const level = getWaitLevel(hospital.wait_en);
    const waitEl = document.getElementById('wait-time');
    waitEl.className = 'text-4xl font-headline font-extrabold mt-1 ' + getWaitTextColor(level);

    const navBtn = document.getElementById('nav-btn');
    if (hospital.lat && hospital.lng) {
        navBtn.href = `https://www.google.com/maps/dir/?api=1&destination=${hospital.lat},${hospital.lng}`;
        navBtn.classList.remove('opacity-50', 'pointer-events-none');
    } else {
        navBtn.href = '#';
        navBtn.classList.add('opacity-50', 'pointer-events-none');
    }

    panel.classList.remove('detail-panel-hidden');
    info.classList.remove('hidden');
    defaultMsg.classList.add('hidden');
    footer.classList.remove('hidden');
}

window.closePanel = () => {
    document.getElementById('detail-panel').classList.add('detail-panel-hidden');
    document.querySelectorAll('.marker-orb').forEach(o => o.classList.remove('active'));
};

function getWaitLevel(waitString) {
    if (!waitString || waitString === 'N/A' || waitString.includes("available") || waitString.includes("Facility")) return 'moderate';
    const num = parseInt(waitString);
    if (isNaN(num)) return 'moderate';
    if (num < 3) return 'short'; // Adjusted threshold
    if (num >= 6) return 'long'; // Adjusted threshold
    return 'moderate';
}

function getWaitTextColor(level) {
    if (level === 'short') return 'text-tertiary';
    if (level === 'long') return 'text-error';
    return 'text-primary';
}

function setupSearch() {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            AppState.filteredData = AppState.data.filter(h => 
                h.name_en.toLowerCase().includes(term) || 
                h.name_fr.toLowerCase().includes(term) ||
                h.zone_en.toLowerCase().includes(term)
            );
            renderList();
            renderMarkers();
        });
    }
}

function updateLastUpdateTime() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const el = document.getElementById('last-update');
    if (el) el.textContent = `Last Synchronized: ${timeStr}`;
}

function showError(msg) {
    console.error(msg);
    // You could implement a toast here if needed
}
