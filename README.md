3D Emergency Traffic Corridor & Hardware Priority Simulation

B.Tech 1st Semester Digital Electronics & Embedded Systems Project

Smart Emergency Traffic Management System with Hardware Priority Resolution

📋 Overview

This project is an interactive 3D digital twin and hardware telemetry simulator built with Three.js, HTML5, and JavaScript. It visualizes a real-time emergency vehicle preemption system powered by a 74HC148 8-to-3 Priority Encoder IC, an Arduino Nano, a 433MHz 4-Channel RF Keychain Remote, a 16×2 I2C LCD Display, and an Active Buzzer.

✨ What's New & Changelog

Latest Updates (v2.1 — Stability & Error Handling)

Reliable CDN Module Resolution (index.html): Switched the Three.js importmap from unpkg.com to esm.sh (three@0.160.0) to prevent sub-module resolution stalls and blank canvas issues.

On-Screen Runtime Error Reporter (index.html): Added global error and unhandledrejection listeners that display diagnostic banners directly on screen if a script or network issue occurs.

Major Animation & Hardware Telemetry Upgrades (v2.0)

Live 16×2 I2C LCD Display Simulator: Added a backlit LCD module in the top-left HUD that mirrors real-time Arduino Nano output (SYSTEM STATUS: NORMAL CYCLE OK vs. EMERGENCY VEHICLE / LANE X CLEAR).

3D Animated Vehicles & RF Wave Rings (app.js):

Civilian Traffic Loop: Four autonomous vehicles follow normal timed traffic light phases (GREEN → YELLOW → RED) and automatically halt at stop lines during red signals or emergency overrides.

Emergency Ambulances: Spawns 3D ambulances with strobing red/blue roof beacons and expanding 433MHz RF signal rings.

Hardware Conflict Resolution Demo (⚡ Simultaneous Conflict D0 + D2): Simulates two emergency vehicles approaching simultaneously from North (D0) and East (D2), demonstrating how the 74HC148 Priority Encoder resolves D0 (Code: 000) at hardware speed before handing over the green corridor to D2 (Code: 010).

Active-Low 74HC148 Register Telemetry: Displays real-time bit-level states for RF_IN (D3..D0), 74HC148_IN (Active-Low), 74HC148_OUT (A2 A1 A0), and decoded binary priority codes.

Web Audio API Siren (Pin D11): Synthesizes an alternating emergency buzzer tone during active preemption (with a toggle switch in the HUD).

4-Stage Operational Pipeline HUD: Highlights signal flow in real time across 1. RF 433MHz → 2. 74HC148 → 3. Nano MCU → 4. Green Wave.

🔌 Hardware Architecture & Pin Mapping

Component / Module

Pin / Signal

Connects To

Function & Notes

433MHz RF Receiver

D0 – D3

74HC148 Inputs I0 – I3

4-channel wireless emergency trigger (D0 = highest priority)

74HC148 Priority Encoder

A0, A1, A2

Arduino Nano D2, D3, D4

Active-low 3-bit binary priority output

74HC148 Priority Encoder

EI (Pin 15)

GND

Active-low Enable Input

16×2 I2C LCD Display

SDA / SCL

Arduino Nano A4 / A5

Live status telemetry (5V / GND)

Active Buzzer

Signal +

Arduino Nano D11

Audio emergency alert (via driver/transistor)

Traffic Light LEDs (12x)

Red, Yellow, Green

Arduino Nano D5 – D10

4 lanes × 3 LEDs with 220–330 Ω current-limiting resistors

Priority Truth Table (74HC148)

Trigger Channel

Approach Lane

Priority Level

Decoded Binary Code

D0

North

Priority 1 (Highest)

000

D1

South

Priority 2

001

D2

East

Priority 3

010

D3

West

Priority 4 (Lowest)

011

🚀 How to Run Locally

Open your terminal inside the smart-traffic-3d/ project directory:

cd smart-traffic-3d


Start a local Python HTTP server on port 5173:

python -m http.server 5173


(If Windows Firewall prompts you, click Allow.)

Open your browser (Chrome or Edge) and navigate to:

http://localhost:5173


Controls:

Left-click + drag: Orbit camera around the 3D intersection

Right-click + drag: Pan camera

Scroll wheel: Zoom in/out

HUD Buttons: Trigger individual lanes (D0–D3), test multi-lane hardware conflict resolution (D0 + D2), or reset to normal timer loop.

👥 Project Contributors

Naman (Roll No: 33): Circuit Design & Hardware Assembly (Breadboard integration, 74HC148 wiring, RF receiver interfacing)

Tejesh (Roll No: 54): Embedded Programming & Logic Implementation (Arduino FSM architecture, priority decoding, I2C LCD routines, 3D simulation)

Lalit Patel (Roll No: 26): Testing, Calibration & Documentation (Latency benchmarking, RF range validation, buzzer calibration)