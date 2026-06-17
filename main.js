import express from 'express';

const app = express();
app.use(express.json());

let gridNodes = [
    {
        node_id: "ZONE_LA_DTLA_01",
        sector: "Downtown LA",
        current_load_mw: 450,
        max_capacity_mw: 400,
        status: "CRITICAL_OVERLOAD",
        diagnosis: "Main sub-station transformer thermal casing breach due to core temperature spikes.",
        eta: "11 MINUTES",
        resolution: "JUNE 18, 2026 // 02:15 UTC",
        // Map configurations
        startX: 20, startY: 130, targetX: 260, targetY: 30, label: "UNIT_ALPHA", pathColor: "rgba(255, 0, 127, 0.4)"
    },
    {
        node_id: "ZONE_LA_SM_02",
        sector: "Santa Monica Pier",
        current_load_mw: 210,
        max_capacity_mw: 500,
        status: "NORMAL",
        diagnosis: "System nominal. Grid frequency stable.",
        eta: "N/A - STANDBY",
        resolution: "N/A"
    },
    {
        node_id: "ZONE_LA_HWD_03",
        sector: "Hollywood Boulevard",
        current_load_mw: 180,
        max_capacity_mw: 300,
        status: "NORMAL",
        diagnosis: "System nominal. Grid frequency stable.",
        eta: "N/A - STANDBY",
        resolution: "N/A"
    },
    {
        node_id: "ZONE_LA_VENICE_04",
        sector: "Venice Beach",
        current_load_mw: 620,
        max_capacity_mw: 600,
        status: "CRITICAL_OVERLOAD",
        diagnosis: "High-voltage distribution cable insulation degradation under peak ocean-air dampness.",
        eta: "24 MINUTES",
        resolution: "JUNE 18, 2026 // 05:40 UTC",
        // Map configurations 
        startX: 280, startY: 120, targetX: 40, targetY: 50, label: "UNIT_GAMMA", pathColor: "rgba(0, 255, 204, 0.4)"
    },
    {
        node_id: "ZONE_LA_KOWN_05",
        sector: "Koreatown",
        current_load_mw: 95,
        max_capacity_mw: 150,
        status: "NORMAL",
        diagnosis: "System nominal. Grid frequency stable.",
        eta: "N/A - STANDBY",
        resolution: "N/A"
    }
];

app.get('/', (req, res) => {
    const cards = gridNodes.map(node => {
        const isOverload = node.status === 'CRITICAL_OVERLOAD';
        return `
            <div class="card ${isOverload ? 'overload' : 'normal'}">
                <h3>${node.sector} <span class="badge">${node.status}</span></h3>
                <p class="node-id">// SYS_LOC: ${node.node_id}</p>
                <div class="metrics">
                    <div><strong>LOAD:</strong> ${node.current_load_mw} MW</div>
                    <div><strong>MAX_CAP:</strong> ${node.max_capacity_mw} MW</div>
                </div>
                <div class="progress-bar">
                    <div class="progress" style="width: ${Math.min((node.current_load_mw / node.max_capacity_mw) * 100, 100)}%"></div>
                </div>
                
                <button class="action-btn" onclick="togglePanel('${node.node_id}')">
                    // INITIALIZE DIAGNOSTICS
                </button>

                <div id="panel-${node.node_id}" class="incident-panel">
                    <h4>INCIDENT RECON REPORT</h4>
                    <p><strong>DIAGNOSIS:</strong> ${node.diagnosis}</p>
                    <p><strong>ESTIMATED ARRIVAL TIME:</strong> <span id="eta-${node.node_id}">${node.eta}</span></p>
                    <p><strong>ESTIMATED RESOLUTION:</strong> ${node.resolution}</p>
                    ${isOverload ? `
                        <button id="dispatch-btn-${node.node_id}" class="dispatch-btn" onclick="dispatchTeam('${node.node_id}', ${node.startX}, ${node.startY}, ${node.targetX}, ${node.targetY}, '${node.label}', '${node.pathColor}')">SEND TEAM TO EVALUATE</button>
                        <div id="map-container-${node.node_id}" class="map-wrapper">
                            <p class="map-label">// FIELD_UNIT_GPS: LIVE TELEMETRY</p>
                            <canvas id="map-canvas-${node.node_id}" width="300" height="150"></canvas>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');

    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>MAIN OPERATIONS CENTER</title>
            <style>
                body {
                    font-family: 'Courier New', Courier, monospace;
                    background-color: #0d0213;
                    color: #ff007f;
                    margin: 0;
                    padding: 40px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    background-image: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06));
                    background-size: 100% 4px, 6px 100%;
                }
                h1 { 
                    color: #ff007f; 
                    text-shadow: 0 0 10px #ff007f, 0 0 20px #ff007f;
                    margin-bottom: 30px; 
                    font-weight: bold;
                    letter-spacing: 2px;
                }
                .grid-container {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
                    gap: 20px;
                    width: 100%;
                    max-width: 1200px;
                }
                .card {
                    background: #1a0826;
                    border: 2px solid #ff007f;
                    border-radius: 0px;
                    padding: 24px;
                    box-shadow: 0 0 15px rgba(255, 0, 127, 0.3);
                    transition: transform 0.2s, box-shadow 0.2s;
                }
                .card:hover { 
                    transform: translateY(-2px);
                    box-shadow: 0 0 25px rgba(255, 0, 127, 0.6);
                }
                .card.normal { 
                    border-color: #00ffcc; 
                    box-shadow: 0 0 15px rgba(0, 255, 204, 0.3);
                    color: #00ffcc;
                }
                .card.normal:hover {
                    box-shadow: 0 0 25px rgba(0, 255, 204, 0.6);
                }
                .card.overload { 
                    border-color: #ff0055; 
                    box-shadow: 0 0 15px rgba(255, 0, 85, 0.4);
                    color: #ff0055;
                    animation: blink 1.5s infinite;
                }
                .node-id { opacity: 0.7; font-size: 0.85rem; margin-top: -5px; }
                .badge {
                    font-size: 0.75rem;
                    padding: 4px 8px;
                    border: 1px dashed;
                    float: right;
                }
                .normal .badge { border-color: #00ffcc; background: rgba(0, 255, 204, 0.1); }
                .overload .badge { border-color: #ff0055; background: rgba(255, 0, 85, 0.1); }
                .metrics { display: flex; justify-content: space-between; margin: 20px 0 10px 0; font-size: 0.95rem; }
                .progress-bar { background: #261138; height: 12px; border: 1px solid #ff007f; overflow: hidden; }
                .normal .progress-bar { border-color: #00ffcc; }
                .progress { height: 100%; }
                .normal .progress { background: #00ffcc; box-shadow: 0 0 10px #00ffcc; }
                .overload .progress { background: #ff0055; box-shadow: 0 0 10px #ff0055; }
                
                .action-btn {
                    margin-top: 20px;
                    width: 100%;
                    background: transparent;
                    color: inherit;
                    border: 1px solid currentColor;
                    padding: 10px;
                    font-family: inherit;
                    cursor: pointer;
                    font-weight: bold;
                }
                .action-btn:hover {
                    background: rgba(255, 255, 255, 0.05);
                }
                .incident-panel {
                    display: none;
                    margin-top: 15px;
                    padding: 15px;
                    background: rgba(0, 0, 0, 0.4);
                    border: 1px dashed currentColor;
                    font-size: 0.85rem;
                }
                .incident-panel h4 {
                    margin: 0 0 10px 0;
                    letter-spacing: 1px;
                }
                .dispatch-btn {
                    margin-top: 10px;
                    width: 100%;
                    background: #ff0055;
                    color: #0d0213;
                    border: none;
                    padding: 8px;
                    font-family: inherit;
                    font-weight: bold;
                    cursor: pointer;
                    box-shadow: 0 0 10px #ff0055;
                    transition: all 0.3s;
                }
                .dispatch-btn:hover {
                    background: #ff3377;
                }
                .dispatch-btn.sent {
                    background: #ff007f;
                    color: #ffffff;
                    box-shadow: 0 0 15px #ff007f;
                    cursor: default;
                }
                .map-wrapper {
                    display: none;
                    margin-top: 15px;
                    text-align: left;
                }
                .map-label {
                    color: #00ffcc;
                    font-size: 0.75rem;
                    margin-bottom: 5px;
                }
                canvas {
                    background: #05000a;
                    border: 1px solid #00ffcc;
                    box-shadow: 0 0 10px rgba(0, 255, 204, 0.2);
                    width: 100%;
                    max-width: 300px;
                }

                @keyframes blink {
                    0% { box-shadow: 0 0 15px rgba(255, 0, 85, 0.4); }
                    50% { box-shadow: 0 0 30px rgba(255, 0, 85, 0.8); }
                    100% { box-shadow: 0 0 15px rgba(255, 0, 85, 0.4); }
                }
            </style>
            <script>
                function togglePanel(nodeId) {
                    const panel = document.getElementById('panel-' + nodeId);
                    panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
                }
                function dispatchTeam(nodeId, sx, sy, tx, ty, label, pathCol) {
                    const btn = document.getElementById('dispatch-btn-' + nodeId);
                    const etaText = document.getElementById('eta-' + nodeId);
                    const mapWrapper = document.getElementById('map-container-' + nodeId);
                    
                    btn.innerHTML = "TEAM DISPATCHED";
                    btn.classList.add('sent');
                    btn.disabled = true;
                    
                    etaText.innerHTML += " // ACTIVE EN ROUTE";
                    mapWrapper.style.display = "block";
                    
                    startMapAnimation(nodeId, sx, sy, tx, ty, label, pathCol);
                }
                function startMapAnimation(nodeId, sx, sy, tx, ty, label, pathCol) {
                    const canvas = document.getElementById('map-canvas-' + nodeId);
                    const ctx = canvas.getContext('2d');
                    
                    let blipX = sx;
                    let blipY = sy;
                    let pulseRadius = 0;

                    function draw() {
                        ctx.clearRect(0, 0, canvas.width, canvas.height);
                        
                        // Radar grid background
                        ctx.strokeStyle = 'rgba(0, 255, 204, 0.1)';
                        ctx.lineWidth = 1;
                        for(let i = 0; i < canvas.width; i += 20) {
                            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
                        }
                        for(let j = 0; j < canvas.height; j += 20) {
                            ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(canvas.width, j); ctx.stroke();
                        }
                        
                        // Unique Vector Path Line
                        ctx.strokeStyle = pathCol;
                        ctx.setLineDash([4, 4]);
                        ctx.beginPath();
                        ctx.moveTo(sx, sy);
                        ctx.lineTo(tx, ty);
                        ctx.stroke();
                        ctx.setLineDash([]);
                        
                        // Target Node Dot
                        ctx.fillStyle = '#ff0055';
                        ctx.beginPath();
                        ctx.arc(tx, ty, 5, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.font = '8px monospace';
                        ctx.fillText('TARGET_NODE', tx - 25, ty - 10);
                        
                        // Pulsing Ring Tracking effect
                        pulseRadius += 0.4;
                        if (pulseRadius > 15) pulseRadius = 0;
                        ctx.strokeStyle = 'rgba(0, 255, 204, ' + (1 - pulseRadius/15) + ')';
                        ctx.beginPath();
                        ctx.arc(blipX, blipY, pulseRadius, 0, Math.PI * 2);
                        ctx.stroke();
                        
                        // Unit Active Position indicator
                        ctx.fillStyle = '#00ffcc';
                        ctx.beginPath();
                        ctx.arc(blipX, blipY, 4, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.fillText(label, blipX + 8, blipY + 3);
                        
                        // Route Movement Engine (calculates pathing velocity vectors)
                        const dx = tx - blipX;
                        const dy = ty - blipY;
                        const dist = Math.sqrt(dx*dx + dy*dy);
                        if(dist > 2) {
                            blipX += (dx / dist) * 0.25;
                            blipY += (dy / dist) * 0.25;
                        }
                        
                        requestAnimationFrame(draw);
                    }
                    draw();
                }
            </script>
        </head>
        <body>
            <h1>MAIN OPERATIONS CENTER</h1>
            <div class="grid-container">${cards}</div>
        </body>
        </html>
    `);
});

app.get('/mcp/tools/get_grid_telemetry', (req, res) => {
    const overloads = gridNodes.filter(n => n.status === "CRITICAL_OVERLOAD");
    res.json(overloads);
});

app.post('/mcp/tools/execute_power_reroute', (req, res) => {
    const { source_node_id, target_node_id, transfer_amount_mw } = req.body;
    const source = gridNodes.find(n => n.node_id === source_node_id);
    const target = gridNodes.find(n => n.node_id === target_node_id);

    if (source && target) {
        source.current_load_mw -= transfer_amount_mw;
        target.current_load_mw += transfer_amount_mw;
        
        source.status = source.current_load_mw > source.max_capacity_mw ? "CRITICAL_OVERLOAD" : "NORMAL";
        target.status = target.current_load_mw > target.max_capacity_mw ? "CRITICAL_OVERLOAD" : "NORMAL";

        res.json({ status: "SUCCESS", message: `Successfully rerouted ${transfer_amount_mw}MW.` });
    } else {
        res.status(400).json({ status: "ERROR", message: "Nodes not found." });
    }
});

app.listen(8000, () => console.log('Smart-Grid MCP Server running on http://localhost:8000'));