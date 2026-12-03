import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// --- SCENE, CAMERA & RENDERER SETUP ---
const container = document.getElementById("canvas-container");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060b14);
scene.fog = new THREE.FogExp2(0x060b14, 0.011);

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    300
);
camera.position.set(28, 26, 28);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.minDistance = 12;
controls.maxDistance = 75;

// --- LIGHTING ---
const ambientLight = new THREE.AmbientLight(0x94a3b8, 1.3);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
dirLight.position.set(25, 45, 20);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
scene.add(dirLight);

// --- GROUND, ROADS & CYBER CIRCUIT GRID ---
const gridHelper = new THREE.GridHelper(120, 60, 0x0ea5e9, 0x0f172a);
gridHelper.position.y = -0.05;
scene.add(gridHelper);

const groundMat = new THREE.MeshStandardMaterial({
    color: 0x0b1322,
    roughness: 0.9,
});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.06;
ground.receiveShadow = true;
scene.add(ground);

// Asphalt Roads (North-South & East-West)
const roadMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.85,
});

const nsRoad = new THREE.Mesh(new THREE.BoxGeometry(9, 0.1, 90), roadMat);
nsRoad.receiveShadow = true;
scene.add(nsRoad);

const ewRoad = new THREE.Mesh(new THREE.BoxGeometry(90, 0.1, 9), roadMat);
ewRoad.receiveShadow = true;
scene.add(ewRoad);

// Center Hardware Hub Pad (74HC148 + Nano Symbolic Core)
const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0369a1,
    emissiveIntensity: 0.5,
    wireframe: true,
});
const centerChip = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.14, 8.8), coreMat);
centerChip.position.y = 0.02;
scene.add(centerChip);

// Lane Divider Dashes & Zebra Crossings
const dashMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
for (let i = -40; i <= 40; i += 4) {
    if (Math.abs(i) < 6) continue;
    const nsDash = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1.8), dashMat);
    nsDash.rotation.x = -Math.PI / 2;
    nsDash.position.set(0, 0.06, i);
    scene.add(nsDash);

    const ewDash = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.22), dashMat);
    ewDash.rotation.x = -Math.PI / 2;
    ewDash.position.set(i, 0.06, 0);
    scene.add(ewDash);
}

// Zebra Crosswalks
function createCrosswalk(x, z, rotate) {
    const group = new THREE.Group();
    for (let offset = -3.4; offset <= 3.4; offset += 1.1) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 2.2), dashMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(offset, 0.065, 0);
        group.add(stripe);
    }
    group.position.set(x, 0, z);
    if (rotate) group.rotation.y = Math.PI / 2;
    scene.add(group);
}
createCrosswalk(0, -6.2, false);
createCrosswalk(0, 6.2, false);
createCrosswalk(-6.2, 0, true);
createCrosswalk(6.2, 0, true);

// --- ANIMATED GREEN CORRIDOR OVERLAYS (4 LANES) ---
// Lanes: 0 = North (-Z), 1 = South (+Z), 2 = East (+X), 3 = West (-X)
const corridorMeshes = [];
const corridorConfigs = [
    { x: -2.1, z: -24, w: 3.6, d: 38 }, // 0: North incoming
    { x: 2.1, z: 24, w: 3.6, d: 38 },   // 1: South incoming
    { x: 24, z: -2.1, w: 38, d: 3.6 },  // 2: East incoming
    { x: -24, z: 2.1, w: 38, d: 3.6 },  // 3: West incoming
];

corridorConfigs.forEach((cfg) => {
    const mat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.0,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w, cfg.d), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(cfg.x, 0.075, cfg.z);
    scene.add(mesh);
    corridorMeshes.push(mesh);
});

// --- 4-WAY TRAFFIC SIGNAL POLES (12 LEDs: R, Y, G) ---
const trafficSignals = [];
const signalPlacements = [
    { x: -5.5, z: -5.5, rotY: 0 },           // 0: North approach signal
    { x: 5.5, z: 5.5, rotY: Math.PI },      // 1: South approach signal
    { x: 5.5, z: -5.5, rotY: -Math.PI / 2 },// 2: East approach signal
    { x: -5.5, z: 5.5, rotY: Math.PI / 2 }, // 3: West approach signal
];

signalPlacements.forEach((pos) => {
    const poleGroup = new THREE.Group();
    poleGroup.position.set(pos.x, 0, pos.z);
    poleGroup.rotation.y = pos.rotY;

    const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.18, 5.2, 12),
        new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6 })
    );
    pole.position.y = 2.6;
    poleGroup.add(pole);

    const housing = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 2.1, 0.75),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    housing.position.y = 4.6;
    poleGroup.add(housing);

    const makeBulb = (yOffset, colorHex) => {
        const mat = new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            emissive: colorHex,
            emissiveIntensity: 0.05,
        });
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), mat);
        bulb.position.set(0, yOffset, -0.35);
        poleGroup.add(bulb);
        return mat;
    };

    const red = makeBulb(5.2, 0xef4444);
    const yellow = makeBulb(4.6, 0xf59e0b);
    const green = makeBulb(4.0, 0x10b981);

    scene.add(poleGroup);
    trafficSignals.push({ red, yellow, green });
});

function setSignalState(laneIndex, state) {
    const sig = trafficSignals[laneIndex];
    sig.red.emissiveIntensity = state === "RED" ? 2.4 : 0.05;
    sig.yellow.emissiveIntensity = state === "YELLOW" ? 2.4 : 0.05;
    sig.green.emissiveIntensity = state === "GREEN" ? 2.6 : 0.05;
}

// --- DECORATIVE CITY BLOCKS ---
const buildingMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.6,
    metalness: 0.3,
});
const buildingCoords = [
    [-16, -16, 10, 14, 10],
    [16, -16, 10, 18, 10],
    [-16, 16, 10, 12, 10],
    [16, 16, 10, 16, 10],
];
buildingCoords.forEach(([x, z, w, h, d]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), buildingMat);
    b.position.set(x, h / 2, z);
    scene.add(b);
});

// --- CIVILIAN VEHICLES (NORMAL TRAFFIC FLOW) ---
const civilianCars = [];
const carColors = [0x38bdf8, 0xa855f7, 0xfbbf24, 0x94a3b8];

function spawnCivilianCar(lane, dist) {
    const carGroup = new THREE.Group();
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 0.85, 3.2),
        new THREE.MeshStandardMaterial({
            color: carColors[lane % carColors.length],
            metalness: 0.4,
            roughness: 0.3,
        })
    );
    body.position.y = 0.55;
    carGroup.add(body);

    const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.65, 1.7),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    cabin.position.set(0, 1.15, -0.1);
    carGroup.add(cabin);

    scene.add(carGroup);
    civilianCars.push({ mesh: carGroup, lane, pos: dist, speed: 0.16 });
}

spawnCivilianCar(0, -24);
spawnCivilianCar(1, 26);
spawnCivilianCar(2, 24);
spawnCivilianCar(3, -26);

// --- EMERGENCY AMBULANCE BUILDER (WITH SIRENS & 433MHz RF WAVE RINGS) ---
const activeAmbulances = [];

function spawnAmbulance(lane) {
    // Avoid duplicate ambulance in same lane
    if (activeAmbulances.some((a) => a.lane === lane)) return;

    const amb = new THREE.Group();

    // White Ambulance Chassis
    const chassis = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 1.3, 4.0),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
    );
    chassis.position.y = 0.8;
    amb.add(chassis);

    // Red Emergency Stripe
    const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 0.32, 4.05),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    stripe.position.y = 0.75;
    amb.add(stripe);

    // Flashing Red & Blue Siren Beacons
    const sirenRedMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xef4444,
        emissiveIntensity: 3.0,
    });
    const sirenBlueMat = new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        emissive: 0x3b82f6,
        emissiveIntensity: 3.0,
    });

    const sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.4), sirenRedMat);
    sirenRed.position.set(-0.45, 1.58, 0.8);
    amb.add(sirenRed);

    const sirenBlue = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.4), sirenBlueMat);
    sirenBlue.position.set(0.45, 1.58, 0.8);
    amb.add(sirenBlue);

    // Expanding 433MHz RF Signal Ring
    const rfRingMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
    });
    const rfRing = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.55, 32), rfRingMat);
    rfRing.rotation.x = -Math.PI / 2;
    rfRing.position.y = 0.25;
    amb.add(rfRing);

    scene.add(amb);
    activeAmbulances.push({
        mesh: amb,
        lane,
        pos: -42,
        sirenRedMat,
        sirenBlueMat,
        rfRing,
        rfRingMat,
    });
}

// --- WEB AUDIO API ACTIVE BUZZER SIREN (PIN D11) ---
let audioCtx = null;
let lastBeepTime = 0;

function playBuzzerBeep(now) {
    const soundOn = document.getElementById("sound-enabled").checked;
    if (!soundOn) return;
    if (now - lastBeepTime < 0.38) return;
    lastBeepTime = now;

    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === "suspended") audioCtx.resume();

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(now % 0.76 < 0.38 ? 960 : 720, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.22);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.23);
    } catch (e) {
        // Ignore audio autoplay block if user hasn't clicked yet
    }
}

// --- HARDWARE STATE MACHINE & 74HC148 PRIORITY ENCODER LOGIC ---
const laneNames = ["NORTH", "SOUTH", "EAST", "WEST"];
const emergencyRequests = [false, false, false, false]; // D0, D1, D2, D3
let normalTimer = 0;
let normalPhase = 0; // 0 = N-S Green, 1 = N-S Yellow, 2 = E-W Green, 3 = E-W Yellow

window.triggerEmergency = function (lane) {
    emergencyRequests[lane] = true;
    spawnAmbulance(lane);
    updateHardwareHUD();
};

window.triggerConflictDemo = function () {
    // Simulates simultaneous emergency vehicles on North (D0) and East (D2)
    // 74HC148 resolves D0 (Code 000) over D2 (Code 010) in hardware!
    emergencyRequests[0] = true;
    emergencyRequests[2] = true;
    spawnAmbulance(0);
    spawnAmbulance(2);
    updateHardwareHUD();
};

window.clearEmergency = function () {
    for (let i = 0; i < 4; i++) emergencyRequests[i] = false;
    while (activeAmbulances.length > 0) {
        const a = activeAmbulances.pop();
        scene.remove(a.mesh);
    }
    updateHardwareHUD();
};

function getResolvedPriorityLane() {
    // 74HC148 Priority Order: D0 (0) > D1 (1) > D2 (2) > D3 (3)
    for (let i = 0; i < 4; i++) {
        if (emergencyRequests[i]) return i;
    }
    return -1;
}

function updateHardwareHUD() {
    const activeLane = getResolvedPriorityLane();
    const banner = document.getElementById("corridor-banner");
    const lcdBox = document.getElementById("lcd-display");
    const lcd1 = document.getElementById("lcd-line-1");
    const lcd2 = document.getElementById("lcd-line-2");
    const buzzerText = document.getElementById("buzzer-state");

    // Pipeline indicators
    const p2 = document.getElementById("pipe-2");
    const p3 = document.getElementById("pipe-3");
    const p4 = document.getElementById("pipe-4");

    // Build RF D3..D0 bitstring
    const rfBits = [3, 2, 1, 0].map((i) => (emergencyRequests[i] ? "1" : "0")).join("");
    const activeLowIn = [3, 2, 1, 0].map((i) => (emergencyRequests[i] ? "0" : "1")).join("");

    document.getElementById("reg-rf").textContent =
        activeLane === -1 ? "0000 (IDLE)" : `${rfBits} (ACTIVE)`;
    document.getElementById("reg-enc-in").textContent = activeLowIn;

    if (activeLane !== -1) {
        // Emergency Override Mode
        const binaryCodes = ["000", "001", "010", "011"];
        const activeLowOut = ["111", "110", "101", "100"];

        banner.className = "status-banner alert";
        banner.textContent = `🚨 OVERRIDE: D${activeLane} (${laneNames[activeLane]}) GREEN CORRIDOR`;

        lcdBox.className = "lcd-screen emergency-lcd";
        lcd1.textContent = "EMERGENCY VEHICLE";
        lcd2.textContent = `LANE ${activeLane + 1} (${laneNames[activeLane]}) CLEAR`;
        buzzerText.textContent = "BUZZER: ON (D11)";

        document.getElementById("reg-fsm").textContent = "EMERGENCY_PREEMPT";
        document.getElementById("reg-enc-out").textContent = `${activeLowOut[activeLane]} (GS=0)`;
        document.getElementById("reg-bin").textContent = `${binaryCodes[activeLane]} (D${activeLane})`;
        document.getElementById("reg-lane").textContent = `${laneNames[activeLane]} ONLY`;

        p2.classList.add("lit");
        p3.classList.add("lit");
        p4.classList.add("lit");
    } else {
        // Normal Traffic Mode
        banner.className = "status-banner";
        banner.textContent = "MODE: NORMAL TIMER LOOP (D5–D10)";

        lcdBox.className = "lcd-screen";
        lcd1.textContent = "SYSTEM STATUS:   ";
        lcd2.textContent = "NORMAL CYCLE OK  ";
        buzzerText.textContent = "BUZZER: OFF";

        document.getElementById("reg-fsm").textContent = "NORMAL_FLOW";
        document.getElementById("reg-enc-out").textContent = "111 (EO=0)";
        document.getElementById("reg-bin").textContent = "NONE";
        document.getElementById("reg-lane").textContent =
            normalPhase < 2 ? "NORTH ↔ SOUTH" : "EAST ↔ WEST";

        p2.classList.remove("lit");
        p3.classList.remove("lit");
        p4.classList.remove("lit");
    }
}

// Helper to position vehicles along any of the 4 lanes
function placeVehicleOnLane(mesh, lane, dist) {
    if (lane === 0) {
        // North -> South (-Z to +Z)
        mesh.position.set(-2.1, 0, dist);
        mesh.rotation.y = 0;
    } else if (lane === 1) {
        // South -> North (+Z to -Z)
        mesh.position.set(2.1, 0, -dist);
        mesh.rotation.y = Math.PI;
    } else if (lane === 2) {
        // East -> West (+X to -X)
        mesh.position.set(-dist, 0, -2.1);
        mesh.rotation.y = -Math.PI / 2;
    } else if (lane === 3) {
        // West -> East (-X to +X)
        mesh.position.set(dist, 0, 2.1);
        mesh.rotation.y = Math.PI / 2;
    }
}

// --- MAIN ANIMATION LOOP ---
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    const priorityLane = getResolvedPriorityLane();

    // 1. Update Signals & Green Corridor Glow
    if (priorityLane !== -1) {
        playBuzzerBeep(elapsed);
        for (let i = 0; i < 4; i++) {
            if (i === priorityLane) {
                setSignalState(i, "GREEN");
                corridorMeshes[i].material.opacity = 0.25 + Math.sin(elapsed * 8) * 0.12;
            } else {
                setSignalState(i, "RED");
                corridorMeshes[i].material.opacity = 0.0;
            }
        }
    } else {
        normalTimer += dt;
        if (normalPhase === 0 && normalTimer > 5) {
            normalPhase = 1;
            normalTimer = 0;
        } else if (normalPhase === 1 && normalTimer > 1.5) {
            normalPhase = 2;
            normalTimer = 0;
            updateHardwareHUD();
        } else if (normalPhase === 2 && normalTimer > 5) {
            normalPhase = 3;
            normalTimer = 0;
        } else if (normalPhase === 3 && normalTimer > 1.5) {
            normalPhase = 0;
            normalTimer = 0;
            updateHardwareHUD();
        }

        const nsState = normalPhase === 0 ? "GREEN" : normalPhase === 1 ? "YELLOW" : "RED";
        const ewState = normalPhase === 2 ? "GREEN" : normalPhase === 3 ? "YELLOW" : "RED";

        setSignalState(0, nsState);
        setSignalState(1, nsState);
        setSignalState(2, ewState);
        setSignalState(3, ewState);

        corridorMeshes.forEach((m) => (m.material.opacity = 0.0));
    }

    // 2. Animate Civilian Cars (Stop at red lights / during emergency override)
    civilianCars.forEach((car) => {
        const canGo =
            priorityLane === -1 &&
            ((car.lane < 2 && normalPhase === 0) || (car.lane >= 2 && normalPhase === 2));

        const atStopLine = car.pos > -11.5 && car.pos < -7.5;
        if (canGo || !atStopLine) {
            car.pos += car.speed;
            if (car.pos > 44) car.pos = -44;
        }
        placeVehicleOnLane(car.mesh, car.lane, car.pos);
    });

    // 3. Animate Emergency Ambulances, Sirens, and 433MHz RF Rings
    for (let i = activeAmbulances.length - 1; i >= 0; i--) {
        const amb = activeAmbulances[i];

        // Strobe siren beacons
        const strobe = Math.sin(elapsed * 20) > 0;
        amb.sirenRedMat.emissiveIntensity = strobe ? 4.0 : 0.2;
        amb.sirenBlueMat.emissiveIntensity = strobe ? 0.2 : 4.0;

        // Expanding 433MHz RF wave ring
        const waveScale = 1 + ((elapsed * 2.5) % 2.5);
        amb.rfRing.scale.set(waveScale, waveScale, 1);
        amb.rfRingMat.opacity = Math.max(0, 0.85 - (waveScale - 1) * 0.34);

        // Move ambulance if its lane has the active green corridor; otherwise hold at stop line
        if (priorityLane === amb.lane || amb.pos > -7) {
            amb.pos += 0.28;
        } else if (amb.pos < -9.5) {
            amb.pos += 0.22;
        }

        placeVehicleOnLane(amb.mesh, amb.lane, amb.pos);

        // Automatically clear emergency once ambulance crosses intersection
        if (amb.pos > 42) {
            scene.remove(amb.mesh);
            emergencyRequests[amb.lane] = false;
            activeAmbulances.splice(i, 1);
            updateHardwareHUD();
        }
    }

    controls.update();
    renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

updateHardwareHUD();
animate();