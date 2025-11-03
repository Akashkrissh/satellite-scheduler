// Global state
const state = {
    scene: null,
    camera: null,
    renderer: null,
    earth: null,
    satelliteMeshes: [],
    stationMeshes: [],
    connectionLines: [],
    satellites: [],
    groundStations: [],
    currentTime: 0,
    isRunning: false,
    score: 0,
    missedWindows: 0,
    gameSpeed: 1,
    logs: [],
    cameraAngle: 0,
    animationFrameId: null,
    gameIntervalId: null
};

// Initialize Three.js scene
function initThreeScene() {
    const mount = document.getElementById('three-mount');
    
    // Scene
    state.scene = new THREE.Scene();
    state.scene.background = new THREE.Color(0x000510);
    
    // Camera
    state.camera = new THREE.PerspectiveCamera(
        50,
        mount.clientWidth / mount.clientHeight,
        0.1,
        1000
    );
    state.camera.position.set(0, 25, 35);
    state.camera.lookAt(0, 0, 0);
    
    // Renderer
    state.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    state.renderer.setSize(mount.clientWidth, mount.clientHeight);
    state.renderer.setPixelRatio(window.devicePixelRatio);
    state.renderer.shadowMap.enabled = true;
    state.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(state.renderer.domElement);
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    state.scene.add(ambientLight);
    
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
    sunLight.position.set(30, 20, 20);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    state.scene.add(sunLight);
    
    const fillLight = new THREE.DirectionalLight(0x4477ff, 0.3);
    fillLight.position.set(-20, 10, -20);
    state.scene.add(fillLight);
    
    // Stars
    createStars();
    
    // Earth
    createEarth();
    
    // Handle resize
    window.addEventListener('resize', handleResize);
    
    // Start animation loop
    animate();
}

function createStars() {
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.2,
        transparent: true,
        opacity: 0.8
    });
    
    const starsVertices = [];
    for (let i = 0; i < 3000; i++) {
        const x = (Math.random() - 0.5) * 200;
        const y = (Math.random() - 0.5) * 200;
        const z = (Math.random() - 0.5) * 200;
        starsVertices.push(x, y, z);
    }
    
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    state.scene.add(stars);
}

function createEarth() {
    const earthGeometry = new THREE.SphereGeometry(8, 128, 128);
    
    // Create procedural Earth texture
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    
    // Ocean
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1a4d7a');
    gradient.addColorStop(0.5, '#2563ab');
    gradient.addColorStop(1, '#1a4d7a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Continents
    ctx.fillStyle = '#2d5a3d';
    ctx.beginPath();
    ctx.ellipse(250, 300, 200, 180, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(400, 650, 120, 200, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(1050, 350, 150, 120, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(1100, 600, 180, 220, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(1500, 350, 300, 180, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(1650, 700, 120, 80, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Mountains
    ctx.fillStyle = '#1a3d2d';
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 50; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, Math.random() * 30 + 10, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1.0;
    
    // Polar ice caps
    ctx.fillStyle = '#e8f4f8';
    ctx.fillRect(0, 0, canvas.width, 80);
    ctx.fillRect(0, canvas.height - 80, canvas.width, 80);
    
    // Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 0; i < 100; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const radius = Math.random() * 60 + 20;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
    
    const earthTexture = new THREE.CanvasTexture(canvas);
    const earthMaterial = new THREE.MeshPhongMaterial({
        map: earthTexture,
        shininess: 15,
        specular: 0x222222,
        emissive: 0x000000
    });
    
    state.earth = new THREE.Mesh(earthGeometry, earthMaterial);
    state.earth.receiveShadow = true;
    state.earth.castShadow = true;
    state.scene.add(state.earth);
    
    // Atmosphere layers
    const atmosphere1 = new THREE.Mesh(
        new THREE.SphereGeometry(8.2, 64, 64),
        new THREE.MeshBasicMaterial({
            color: 0x4488ff,
            transparent: true,
            opacity: 0.25,
            side: THREE.BackSide
        })
    );
    state.earth.add(atmosphere1);
    
    const atmosphere2 = new THREE.Mesh(
        new THREE.SphereGeometry(8.4, 64, 64),
        new THREE.MeshBasicMaterial({
            color: 0x6699ff,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide
        })
    );
    state.earth.add(atmosphere2);
    
    // Grid
    const gridHelper = new THREE.PolarGridHelper(8.05, 24, 12, 96, 0x3366ff, 0x2244aa);
    gridHelper.rotation.x = Math.PI / 2;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.3;
    state.earth.add(gridHelper);
}

function handleResize() {
    const mount = document.getElementById('three-mount');
    const width = mount.clientWidth;
    const height = mount.clientHeight;
    state.camera.aspect = width / height;
    state.camera.updateProjectionMatrix();
    state.renderer.setSize(width, height);
}

function animate() {
    state.animationFrameId = requestAnimationFrame(animate);
    
    if (state.earth) {
        state.earth.rotation.y += 0.001;
    }
    
    // Rotate camera
    const radius = 35;
    state.camera.position.x = Math.sin(state.cameraAngle) * radius;
    state.camera.position.z = Math.cos(state.cameraAngle) * radius;
    state.camera.lookAt(0, 0, 0);
    
    state.renderer.render(state.scene, state.camera);
}

// Initialize satellites and ground stations
function initGameObjects() {
    state.satellites = [
        { id: 1, name: 'SAT-Alpha', altitude: 12, inclination: 0, longitude: 0, speed: 2, priority: 3, dataSize: 120, color: 0x00aaff },
        { id: 2, name: 'SAT-Beta', altitude: 14, inclination: 30, longitude: 120, speed: 1.8, priority: 2, dataSize: 80, color: 0xff00aa },
        { id: 3, name: 'SAT-Gamma', altitude: 16, inclination: 60, longitude: 240, speed: 1.5, priority: 1, dataSize: 150, color: 0x00ff88 },
        { id: 4, name: 'SAT-Delta', altitude: 13, inclination: 90, longitude: 60, speed: 2.2, priority: 2, dataSize: 100, color: 0xffaa00 }
    ];
    
    state.groundStations = [
        { id: 1, name: 'Station-Alpha', lat: 40, lon: -100, bandwidth: 100, range: 45, active: null, cooldown: 0 },
        { id: 2, name: 'Station-Beta', lat: 35, lon: 139, bandwidth: 80, range: 40, active: null, cooldown: 0 },
        { id: 3, name: 'Station-Gamma', lat: 51, lon: 0, bandwidth: 120, range: 50, active: null, cooldown: 0 },
        { id: 4, name: 'Station-Delta', lat: -33, lon: 151, bandwidth: 90, range: 42, active: null, cooldown: 0 }
    ];
    
    addLog('Ground control initialized. All systems nominal.');
    
    // Create 3D objects
    createSatelliteMeshes();
    createStationMeshes();
    
    // Render UI
    renderSatellites();
    renderStations();
}

function createSatelliteMeshes() {
    state.satellites.forEach(sat => {
        const satGroup = new THREE.Group();
        
        // Main body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.6, 0.4),
            new THREE.MeshPhongMaterial({
                color: sat.color,
                emissive: sat.color,
                emissiveIntensity: 0.3,
                shininess: 80
            })
        );
        body.castShadow = true;
        satGroup.add(body);
        
        // Solar panels
        const panelMaterial = new THREE.MeshPhongMaterial({
            color: 0x1a1a3a,
            emissive: 0x0000ff,
            emissiveIntensity: 0.2,
            shininess: 100
        });
        const panel1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.5), panelMaterial);
        panel1.position.x = -0.75;
        satGroup.add(panel1);
        
        const panel2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.5), panelMaterial);
        panel2.position.x = 0.75;
        satGroup.add(panel2);
        
        // Antenna
        const antenna = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8),
            new THREE.MeshPhongMaterial({ color: 0xcccccc })
        );
        antenna.position.y = 0.55;
        satGroup.add(antenna);
        
        state.scene.add(satGroup);
        state.satelliteMeshes.push({ id: sat.id, mesh: satGroup });
    });
}

function createStationMeshes() {
    state.groundStations.forEach(station => {
        const stationGroup = new THREE.Group();
        
        // Base
        const base = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.4, 0.2, 8),
            new THREE.MeshPhongMaterial({ color: 0x666666 })
        );
        stationGroup.add(base);
        
        // Dish
        const dish = new THREE.Mesh(
            new THREE.SphereGeometry(0.35, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2),
            new THREE.MeshPhongMaterial({
                color: 0xeeeeee,
                side: THREE.DoubleSide,
                shininess: 80
            })
        );
        dish.rotation.x = Math.PI;
        dish.position.y = 0.3;
        stationGroup.add(dish);
        
        // Position on Earth
        const phi = (90 - station.lat) * (Math.PI / 180);
        const theta = (station.lon + 180) * (Math.PI / 180);
        const radius = 8.1;
        
        stationGroup.position.x = -(radius * Math.sin(phi) * Math.cos(theta));
        stationGroup.position.y = radius * Math.cos(phi);
        stationGroup.position.z = radius * Math.sin(phi) * Math.sin(theta);
        
        stationGroup.lookAt(0, 0, 0);
        stationGroup.rotateX(Math.PI);
        
        state.scene.add(stationGroup);
        state.stationMeshes.push({ id: station.id, mesh: stationGroup });
    });
}

// Game loop
function startGameLoop() {
    if (state.gameIntervalId) {
        clearInterval(state.gameIntervalId);
    }
    
    state.gameIntervalId = setInterval(() => {
        state.currentTime++;
        updateStats();
        
        // Update satellites
        state.satellites.forEach(sat => {
            sat.longitude = (sat.longitude + sat.speed) % 360;
        });
        
        // Update ground stations
        state.groundStations.forEach(station => {
            if (station.active) {
                const sat = state.satellites.find(s => s.id === station.active.satId);
                if (sat) {
                    const newProgress = station.active.progress + (station.bandwidth / sat.dataSize) * 10;
                    
                    if (newProgress >= 100) {
                        const points = sat.priority * 10;
                        state.score += points;
                        addLog(`✓ ${station.name} completed transmission with ${sat.name} (+${points} pts)`);
                        station.active = null;
                        station.cooldown = 5;
                    } else if (!isInRange(sat, station)) {
                        addLog(`✗ ${station.name} lost contact with ${sat.name}`);
                        state.missedWindows++;
                        station.active = null;
                        station.cooldown = 3;
                    } else {
                        station.active.progress = newProgress;
                    }
                }
            }
            
            if (station.cooldown > 0) {
                station.cooldown--;
            }
        });
        
        updatePositions();
        updateStats();
        renderSatellites();
        renderStations();
    }, 1000 / state.gameSpeed);
}

function stopGameLoop() {
    if (state.gameIntervalId) {
        clearInterval(state.gameIntervalId);
        state.gameIntervalId = null;
    }
}

function updatePositions() {
    // Update satellite positions
    state.satellites.forEach(sat => {
        const meshObj = state.satelliteMeshes.find(m => m.id === sat.id);
        if (meshObj) {
            const phi = (90 - sat.inclination) * (Math.PI / 180);
            const theta = (sat.longitude + 180) * (Math.PI / 180);
            
            meshObj.mesh.position.x = -(sat.altitude * Math.sin(phi) * Math.cos(theta));
            meshObj.mesh.position.y = sat.altitude * Math.cos(phi);
            meshObj.mesh.position.z = sat.altitude * Math.sin(phi) * Math.sin(theta);
            
            meshObj.mesh.lookAt(0, 0, 0);
            meshObj.mesh.rotation.y += 0.05;
        }
    });
    
    // Update connection lines
    state.connectionLines.forEach(line => {
        state.scene.remove(line);
    });
    state.connectionLines = [];
    
    state.groundStations.forEach(station => {
        if (station.active) {
            const sat = state.satellites.find(s => s.id === station.active.satId);
            const stationMesh = state.stationMeshes.find(m => m.id === station.id);
            const satMesh = state.satelliteMeshes.find(m => m.id === sat?.id);
            
            if (stationMesh && satMesh) {
                const points = [
                    stationMesh.mesh.position.clone(),
                    satMesh.mesh.position.clone()
                ];
                const geometry = new THREE.BufferGeometry().setFromPoints(points);
                const material = new THREE.LineBasicMaterial({
                    color: 0x00ff88,
                    transparent: true,
                    opacity: 0.6
                });
                const line = new THREE.Line(geometry, material);
                state.scene.add(line);
                state.connectionLines.push(line);
            }
        }
    });
    
    // Update station colors
    state.stationMeshes.forEach(stationObj => {
        const station = state.groundStations.find(s => s.id === stationObj.id);
        if (station && stationObj.mesh.children[1]) {
            const dish = stationObj.mesh.children[1];
            if (station.active) {
                dish.material.color.setHex(0x00ff88);
                dish.material.emissive = new THREE.Color(0x00ff88);
                dish.material.emissiveIntensity = 0.5;
            } else if (station.cooldown > 0) {
                dish.material.color.setHex(0xff6600);
                dish.material.emissive = new THREE.Color(0xff6600);
                dish.material.emissiveIntensity = 0.3;
            } else {
                dish.material.color.setHex(0xeeeeee);
                dish.material.emissive = new THREE.Color(0x000000);
                dish.material.emissiveIntensity = 0;
            }
        }
    });
}

function isInRange(satellite, station) {
    const satPhi = (90 - satellite.inclination) * (Math.PI / 180);
    const satTheta = (satellite.longitude + 180) * (Math.PI / 180);
    const satX = Math.sin(satPhi) * Math.cos(satTheta);
    const satY = Math.cos(satPhi);
    const satZ = Math.sin(satPhi) * Math.sin(satTheta);
    
    const staPhi = (90 - station.lat) * (Math.PI / 180);
    const staTheta = (station.lon + 180) * (Math.PI / 180);
    const staX = Math.sin(staPhi) * Math.cos(staTheta);
    const staY = Math.cos(staPhi);
    const staZ = Math.sin(staPhi) * Math.sin(staTheta);
    
    const dotProduct = satX * staX + satY * staY + satZ * staZ;
    const angle = Math.acos(dotProduct) * (180 / Math.PI);
    
    return angle <= station.range;
}

function scheduleTransmission(stationId, satelliteId) {
    const station = state.groundStations.find(s => s.id === stationId);
    const satellite = state.satellites.find(s => s.id === satelliteId);
    
    if (!station || !satellite) return;
    
    if (station.active) {
        addLog(`⚠ ${station.name} is already transmitting`);
        return;
    }
    
    if (station.cooldown > 0) {
        addLog(`⚠ ${station.name} is in cooldown (${station.cooldown}s)`);
        return;
    }
    
    if (!isInRange(satellite, station)) {
        addLog(`⚠ ${satellite.name} is out of range for ${station.name}`);
        return;
    }
    
    station.active = { satId: satelliteId, progress: 0 };
    addLog(`→ ${station.name} initiated contact with ${satellite.name}`);
    renderSatellites();
    renderStations();
}

function addLog(message) {
    state.logs.push({ time: state.currentTime, message });
    if (state.logs.length > 6) {
        state.logs.shift();
    }
    renderLogs();
}

function updateStats() {
    document.getElementById('time-value').textContent = state.currentTime + 's';
    document.getElementById('score-value').textContent = state.score;
    document.getElementById('missed-value').textContent = state.missedWindows;
}

function renderSatellites() {
    const container = document.getElementById('satellites-list');
    container.innerHTML = '';
    
    state.satellites.forEach(sat => {
        const card = document.createElement('div');
        card.className = 'satellite-card';
        
        const header = document.createElement('div');
        header.className = 'satellite-header';
        
        const info = document.createElement('div');
        info.className = 'satellite-info';
        info.innerHTML = `
            <div class="satellite-name">${sat.name}</div>
            <div class="satellite-specs">Alt: ${sat.altitude}km | P${sat.priority} | ${sat.dataSize}MB</div>
        `;
        
        const color = document.createElement('div');
        color.className = 'satellite-color';
        color.style.backgroundColor = '#' + sat.color.toString(16).padStart(6, '0');
        
        header.appendChild(info);
        header.appendChild(color);
        
        const buttons = document.createElement('div');
        buttons.className = 'satellite-buttons';
        
        state.groundStations.forEach(station => {
            const inRange = isInRange(sat, station);
            const isActive = station.active?.satId === sat.id;
            
            const btn = document.createElement('button');
            btn.className = 'satellite-btn';
            
            if (isActive) {
                btn.className += ' satellite-btn-active';
                btn.textContent = station.active.progress.toFixed(0) + '%';
                btn.disabled = true;
            } else if (inRange && !station.active && station.cooldown === 0) {
                btn.className += ' satellite-btn-available';
                btn.textContent = station.name.split('-')[1];
                btn.onclick = () => scheduleTransmission(station.id, sat.id);
            } else {
                btn.className += ' satellite-btn-disabled';
                btn.textContent = station.name.split('-')[1];
                btn.disabled = true;
            }
            
            buttons.appendChild(btn);
        });
        
        card.appendChild(header);
        card.appendChild(buttons);
        container.appendChild(card);
    });
}

function renderStations() {
    const container = document.getElementById('stations-list');
    container.innerHTML = '';
    
    state.groundStations.forEach(station => {
        const card = document.createElement('div');
        card.className = 'station-card';
        
        const header = document.createElement('div');
        header.className = 'station-header';
        
        const info = document.createElement('div');
        info.className = 'station-info';
        info.innerHTML = `
            <div class="station-name">${station.name}</div>
            <div class="station-specs">${station.bandwidth}Mbps | ${station.range}° range</div>
        `;
        
        header.appendChild(info);
        
        if (station.cooldown > 0) {
            const cooldown = document.createElement('span');
            cooldown.className = 'station-cooldown';
            cooldown.textContent = `CD: ${station.cooldown}s`;
            header.appendChild(cooldown);
        }
        
        card.appendChild(header);
        
        if (station.active) {
            const sat = state.satellites.find(s => s.id === station.active.satId);
            const progress = document.createElement('div');
            progress.className = 'station-progress';
            progress.innerHTML = `
                <div class="progress-info">
                    <span class="progress-satellite">→ ${sat?.name}</span>
                    <span class="progress-percent">${station.active.progress.toFixed(0)}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${station.active.progress}%"></div>
                </div>
            `;
            card.appendChild(progress);
        }
        
        container.appendChild(card);
    });
}

function renderLogs() {
    const container = document.getElementById('logs-container');
    
    if (state.logs.length === 0) {
        container.innerHTML = '<div class="log-empty">No activity yet...</div>';
        return;
    }
    
    container.innerHTML = state.logs.map(log => 
        `<div class="log-entry"><span class="log-time">[${log.time}s]</span> ${log.message}</div>`
    ).join('');
}

function reset() {
    state.currentTime = 0;
    state.score = 0;
    state.missedWindows = 0;
    state.isRunning = false;
    state.logs = [];
    state.groundStations.forEach(s => {
        s.active = null;
        s.cooldown = 0;
    });
    
    stopGameLoop();
    updateStats();
    renderSatellites();
    renderStations();
    renderLogs();
    
    const startBtn = document.getElementById('start-pause-btn');
    startBtn.textContent = 'Start';
    startBtn.className = 'btn btn-start';
    
    addLog('System reset. All stations ready.');
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Initialize
    initThreeScene();
    initGameObjects();
    updateStats();
    
    // Start/Pause button
    document.getElementById('start-pause-btn').addEventListener('click', () => {
        state.isRunning = !state.isRunning;
        const btn = document.getElementById('start-pause-btn');
        
        if (state.isRunning) {
            btn.textContent = 'Pause';
            btn.className = 'btn btn-pause';
            startGameLoop();
        } else {
            btn.textContent = 'Start';
            btn.className = 'btn btn-start';
            stopGameLoop();
        }
    });
    
    // Reset button
    document.getElementById('reset-btn').addEventListener('click', reset);
    
    // Camera controls
    document.getElementById('rotate-left').addEventListener('click', () => {
        state.cameraAngle -= 0.2;
    });
    
    document.getElementById('rotate-right').addEventListener('click', () => {
        state.cameraAngle += 0.2;
    });
    
    // Speed controls
    document.querySelectorAll('.speed-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const speed = parseInt(btn.dataset.speed);
            state.gameSpeed = speed;
            
            document.querySelectorAll('.speed-btn').forEach(b => {
                b.classList.remove('speed-active');
            });
            btn.classList.add('speed-active');
            
            if (state.isRunning) {
                stopGameLoop();
                startGameLoop();
            }
        });
    });
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    stopGameLoop();
    if (state.animationFrameId) {
        cancelAnimationFrame(state.animationFrameId);
    }
    if (state.renderer) {
        state.renderer.dispose();
    }
});
