// ============================================
// GeoFS Multiplayer Auto-Follow Script v1
// ============================================

(function() {
    'use strict';

    let targetId = null;
    let timer = null;
    let canvasTimer = null;
    let manualSpeed = 999;
    let targetRange = 500;

    let offsetForward = -150;
    let offsetRight = 30;
    let offsetUp = 10;

    let originalAfterBurnerValues = [];
    let afterBurnerBoosted = false;

    // === SMOOTHING for the red dot ===
    let rawRelForward = 0;
    let rawRelRight = 0;
    let rawRelAlt = 0;
    let smoothedRelForward = 0;
    let smoothedRelRight = 0;
    let hasCurrentPos = false;
    const POS_SMOOTHING = 0.25;

    // === UI ===
    function createUI() {
        if (document.getElementById('mp-follow-panel')) return;

        const panel = document.createElement('div');
        panel.id = 'mp-follow-panel';
        panel.style.cssText = `
            position: fixed; top: 60px; right: 20px; z-index: 9999;
            background: rgba(10,10,15,0.94); border: 1px solid #333;
            border-radius: 12px; padding: 14px; color: #eee;
            font-family: 'Segoe UI', system-ui, sans-serif; font-size: 12px;
            width: 320px; box-shadow: 0 8px 32px rgba(0,0,0,0.6);
        `;

        panel.innerHTML = `
            <div style="font-weight:800; margin-bottom:10px; font-size:14px; color:#ff9f43; text-align:center; letter-spacing:1px;">
                🎯 FOLLOW V17 FORMATION
            </div>
            
            <div style="font-size:9px; color:#888; text-transform:uppercase; letter-spacing:1px; margin-bottom:4px;">Target Player</div>
            <select id="mp-target-select" style="
                width:100%; padding:6px; margin-bottom:10px; border-radius:4px;
                background:#333; color:#fff; border:1px solid #555; font-size:12px;
            "><option value="nearest">Nearest (Auto)</option></select>

            <div style="font-size:9px; color:#888; text-transform:uppercase; letter-spacing:1px; margin-bottom:6px;">
                📍 Position around target (drag)
            </div>
            
            <div style="display:flex; gap:8px; margin-bottom:10px;">
                <div style="position:relative; flex:1;">
                    <canvas id="mp-pos-canvas" width="230" height="230" style="
                        width:100%; height:230px; background:#1a1a2e; border:1px solid #444;
                        border-radius:6px; cursor:grab; display:block;
                    "></canvas>
                    <div style="position:absolute; top:4px; left:6px; font-size:9px; color:#4fc3f7;">FRONT</div>
                    <div style="position:absolute; bottom:4px; left:6px; font-size:9px; color:#ff9800;">BEHIND</div>
                    <div style="position:absolute; top:50%; right:6px; transform:translateY(-50%); font-size:9px; color:#4caf50;">RIGHT</div>
                    <div style="position:absolute; top:50%; left:6px; transform:translateY(-50%); font-size:9px; color:#e91e63;">LEFT</div>
                    <div style="position:absolute; bottom:18px; right:6px; font-size:8px; text-align:right; line-height:1.4;">
                        <span style="color:#4caf50;">●</span> Target<br>
                        <span style="color:#4fc3f7;">●</span> Goal<br>
                        <span style="color:#ff1744;">●</span> You
                    </div>
                </div>
                
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; width:40px;">
                    <div style="font-size:10px; color:#4fc3f7; font-weight:bold;">▲</div>
                    <div style="font-size:8px; color:#888; margin-bottom:4px;">UP</div>
                    <input type="range" id="mp-up-slider" min="-2000" max="2000" value="${offsetUp}" 
                        style="writing-mode: bt-lr; -webkit-appearance: slider-vertical; width:24px; height:150px; flex:1;">
                    <div style="font-size:8px; color:#888; margin-top:4px;">DOWN</div>
                    <div style="font-size:10px; color:#ff9800; font-weight:bold;">▼</div>
                    <div id="mp-up-label" style="font-size:10px; color:#fff; margin-top:4px; font-weight:bold;">${offsetUp}m</div>
                </div>
            </div>

            <div style="display:flex; gap:6px; margin-bottom:10px;">
                <div style="flex:1;">
                    <div style="font-size:8px; color:#888; margin-bottom:2px;">Back/Front (m)</div>
                    <input type="number" id="mp-forward-input" value="${offsetForward}" step="10" style="
                        width:100%; padding:4px; border-radius:4px; background:#333; color:#fff; border:1px solid #555; font-size:11px;
                    ">
                </div>
                <div style="flex:1;">
                    <div style="font-size:8px; color:#888; margin-bottom:2px;">Left/Right (m)</div>
                    <input type="number" id="mp-right-input" value="${offsetRight}" step="10" style="
                        width:100%; padding:4px; border-radius:4px; background:#333; color:#fff; border:1px solid #555; font-size:11px;
                    ">
                </div>
                <div style="flex:1;">
                    <div style="font-size:8px; color:#888; margin-bottom:2px;">Altitude (m)</div>
                    <input type="number" id="mp-up-input" value="${offsetUp}" step="50" style="
                        width:100%; padding:4px; border-radius:4px; background:#333; color:#fff; border:1px solid #555; font-size:11px;
                    ">
                </div>
            </div>

            <div style="font-size:9px; color:#ff9f43; font-weight:bold; margin-bottom:2px;">
                🎯 TARGET RANGE: <span id="mp-range-label">${targetRange}m</span>
            </div>
            <input type="range" id="mp-range-slider" min="100" max="3000" step="50" value="${targetRange}" style="width:100%; margin-bottom:4px;">
            <div style="font-size:9px; color:#888; margin-bottom:10px; font-style:italic;">
                Out of range = AB x2 • In range = Smart Formation Logic
            </div>

            <div style="margin-bottom:10px;">
                <div style="font-size:9px; color:#888; margin-bottom:4px;">Manual speed (kts) [out of range]</div>
                <input type="number" id="mp-speed-input" value="${manualSpeed}" style="
                    width:100%; padding:6px; border-radius:4px; background:#333; color:#fff; border:1px solid #555; font-size:12px;
                ">
            </div>

            <button id="mp-toggle-btn" style="
                width:100%; padding:10px; border:none; border-radius:6px;
                background:#27ae60; color:#fff; font-weight:bold; cursor:pointer;
                font-size:13px; margin-bottom:10px;
            ">▶ Start Follow</button>

            <div id="mp-status-info" style="
                font-size:11px; color:#aaa; text-align:left; 
                background:rgba(0,0,0,0.4); padding:10px; border-radius:6px; min-height: 130px;
                border: 1px solid #222;
            ">⏸️ Inactive. Click Start.</div>
            
            <button id="mp-refresh-btn" style="
                width:100%; padding:5px; margin-top:10px; border:none; border-radius:4px;
                background:#444; color:#ccc; cursor:pointer; font-size:10px;
            ">🔄 Refresh Player List</button>
        `;

        document.body.appendChild(panel);
        setupCanvasDrag();
        
        document.getElementById('mp-toggle-btn').addEventListener('click', toggleFollow);
        document.getElementById('mp-refresh-btn').addEventListener('click', populatePlayerList);
        document.getElementById('mp-target-select').addEventListener('change', (e) => {
            targetId = e.target.value === 'nearest' ? null : e.target.value;
        });
        document.getElementById('mp-speed-input').addEventListener('change', (e) => {
            manualSpeed = Math.max(0, parseInt(e.target.value) || 0);
        });
        document.getElementById('mp-range-slider').addEventListener('input', (e) => {
            targetRange = parseInt(e.target.value);
            document.getElementById('mp-range-label').textContent = targetRange + 'm';
        });
        document.getElementById('mp-up-slider').addEventListener('input', (e) => {
            offsetUp = parseInt(e.target.value);
            document.getElementById('mp-up-label').textContent = offsetUp + 'm';
            document.getElementById('mp-up-input').value = offsetUp;
        });
        document.getElementById('mp-forward-input').addEventListener('change', (e) => {
            offsetForward = Math.max(-1000, Math.min(1000, parseInt(e.target.value) || 0));
            e.target.value = offsetForward;
        });
        document.getElementById('mp-right-input').addEventListener('change', (e) => {
            offsetRight = Math.max(-1000, Math.min(1000, parseInt(e.target.value) || 0));
            e.target.value = offsetRight;
        });
        document.getElementById('mp-up-input').addEventListener('change', (e) => {
            offsetUp = Math.max(-2000, Math.min(2000, parseInt(e.target.value) || 0));
            e.target.value = offsetUp;
            document.getElementById('mp-up-slider').value = offsetUp;
            document.getElementById('mp-up-label').textContent = offsetUp + 'm';
        });
    }

    // === Canvas ===
    function setupCanvasDrag() {
        const canvas = document.getElementById('mp-pos-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let isDragging = false;

        function draw() {
            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);
            
            ctx.strokeStyle = 'rgba(255,255,255,0.05)';
            ctx.lineWidth = 1;
            for (let i = 0; i <= 10; i++) {
                const x = (w / 10) * i;
                const y = (h / 10) * i;
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
            }
            
            ctx.strokeStyle = 'rgba(255,255,255,0.2)';
            ctx.beginPath(); ctx.moveTo(w/2, 0); ctx.lineTo(w/2, h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, h/2); ctx.lineTo(w, h/2); ctx.stroke();

            const scale = 0.2;
            const rangeRadius = targetRange * scale;
            if (rangeRadius < w) {
                ctx.strokeStyle = 'rgba(255,152,0,0.3)';
                ctx.lineWidth = 1;
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                ctx.arc(w/2, h/2, rangeRadius, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
            }
            
            ctx.fillStyle = '#4caf50';
            ctx.beginPath(); ctx.arc(w/2, h/2, 6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('T', w/2, h/2 + 3);
            
            const planeX = w/2 + (offsetRight * scale);
            const planeY = h/2 - (offsetForward * scale);
            const cX = Math.max(10, Math.min(w - 10, planeX));
            const cY = Math.max(10, Math.min(h - 10, planeY));
            
            ctx.fillStyle = '#4fc3f7';
            ctx.beginPath(); ctx.arc(cX, cY, 6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#000';
            ctx.fillText('✈', cX, cY + 3);

            if (hasCurrentPos) {
                const myX = w/2 + (smoothedRelRight * scale);
                const myY = h/2 - (smoothedRelForward * scale);
                const mX = Math.max(5, Math.min(w - 5, myX));
                const mY = Math.max(5, Math.min(h - 5, myY));
                
                ctx.fillStyle = 'rgba(255,23,68,0.2)';
                ctx.beginPath(); ctx.arc(mX, mY, 10, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ff1744';
                ctx.beginPath(); ctx.arc(mX, mY, 5, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = 'rgba(255,23,68,0.6)';
                ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.arc(mX, mY, 8, 0, Math.PI * 2); ctx.stroke();
            }
            
            const dist = Math.sqrt(offsetForward**2 + offsetRight**2).toFixed(0);
            ctx.fillStyle = '#fff';
            ctx.font = '10px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`Goal: ${dist}m`, 5, h - 5);
        }
        
        window.__drawCanvas = draw;
        draw();

        function getMousePos(e) {
            const rect = canvas.getBoundingClientRect();
            return {
                x: (e.clientX - rect.left) * (canvas.width / rect.width),
                y: (e.clientY - rect.top) * (canvas.height / rect.height)
            };
        }

        function updateFromMouse(e) {
            const pos = getMousePos(e);
            const scale = 0.2;
            offsetRight = Math.max(-1000, Math.min(1000, Math.round((pos.x - canvas.width/2) / scale)));
            offsetForward = Math.max(-1000, Math.min(1000, Math.round(-(pos.y - canvas.height/2) / scale)));
            
            document.getElementById('mp-forward-input').value = offsetForward;
            document.getElementById('mp-right-input').value = offsetRight;
        }

        canvas.addEventListener('mousedown', (e) => { isDragging = true; updateFromMouse(e); });
        canvas.addEventListener('mousemove', (e) => { if (isDragging) updateFromMouse(e); });
        canvas.addEventListener('mouseup', () => { isDragging = false; });
        canvas.addEventListener('mouseleave', () => { isDragging = false; });
        canvas.addEventListener('touchstart', (e) => { isDragging = true; updateFromMouse(e.touches[0]); e.preventDefault(); });
        canvas.addEventListener('touchmove', (e) => { if (isDragging) updateFromMouse(e.touches[0]); e.preventDefault(); });
        canvas.addEventListener('touchend', () => { isDragging = false; });
    }

    function startCanvasLoop() {
        if (canvasTimer) cancelAnimationFrame(canvasTimer);
        function loop() {
            if (window.__drawCanvas) window.__drawCanvas();
            canvasTimer = requestAnimationFrame(loop);
        }
        canvasTimer = requestAnimationFrame(loop);
    }

    function stopCanvasLoop() {
        if (canvasTimer) {
            cancelAnimationFrame(canvasTimer);
            canvasTimer = null;
        }
    }

    // === Calculate relative position (for UI and Formation Logic) ===
    function updateMyRelativePosition(myPos, targetPos) {
        if (!myPos || !targetPos) { hasCurrentPos = false; return; }
        
        const targetHeading = targetPos[3] || 0;
        const headingRad = targetHeading * Math.PI / 180;
        
        const dLat = (myPos[0] - targetPos[0]) * 111320;
        const cosLat = Math.cos(targetPos[0] * Math.PI / 180) || 1;
        const dLon = (myPos[1] - targetPos[1]) * 111320 * cosLat;
        
        const fwdX = Math.sin(headingRad);
        const fwdY = Math.cos(headingRad);
        const rightX = Math.cos(headingRad);
        const rightY = -Math.sin(headingRad);
        
        rawRelForward = dLat * fwdY + dLon * fwdX;
        rawRelRight = dLat * rightY + dLon * rightX;
        rawRelAlt = myPos[2] - targetPos[2];
        
        if (!hasCurrentPos) {
            smoothedRelForward = rawRelForward;
            smoothedRelRight = rawRelRight;
        } else {
            smoothedRelForward += (rawRelForward - smoothedRelForward) * POS_SMOOTHING;
            smoothedRelRight += (rawRelRight - smoothedRelRight) * POS_SMOOTHING;
        }
        
        hasCurrentPos = true;
    }

    // === Player List ===
    function populatePlayerList() {
        const select = document.getElementById('mp-target-select');
        if (!select) return;
        
        const users = window.multiplayer ? window.multiplayer.visibleUsers : null;
        select.innerHTML = '<option value="nearest">Nearest (Auto)</option>';
        if (!users) return;

        const myPos = getMyPosition();
        const list = [];
        
        for (const id in users) {
            if (String(id) === String(window.multiplayer.myId)) continue;
            const u = users[id];
            const callsign = u.callsign || "Unknown";
            if (callsign === "Foo" || callsign.toLowerCase().includes("foo")) continue;
            const pos = getTargetPosition(id);
            if (!pos) continue;
            list.push({ id, callsign, dist: myPos ? Math.round(getDistance(myPos, pos)) : 9999 });
        }

        list.sort((a, b) => a.dist - b.dist);
        list.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = `${p.callsign} (${p.dist}m)`;
            select.appendChild(option);
        });
    }

    // === Data ===
    function getMyPosition() {
        try {
            const inst = window.geofs.aircraft.instance;
            if (inst && inst.llaLocation) return inst.llaLocation;
            const cam = window.geofs.camera;
            if (cam && cam.lla) return [cam.lla[1], cam.lla[0], cam.lla[2], 0, 0, 0];
        } catch (e) {}
        return null;
    }

    function getTargetPosition(id) {
        try {
            const users = window.multiplayer.visibleUsers;
            if (!users || !users[id]) return null;
            const u = users[id];
            if (u.currentInterpolatedCoord) return u.currentInterpolatedCoord;
            if (u.lastUpdate && u.lastUpdate.co) return u.lastUpdate.co;
        } catch (e) {}
        return null;
    }

    function getTargetSpeed(id) {
        try {
            const users = window.multiplayer.visibleUsers;
            if (!users || !users[id]) return 250;
            const u = users[id];
            if (u.lastUpdate && u.lastUpdate.st && typeof u.lastUpdate.st.as === 'number') return u.lastUpdate.st.as;
        } catch (e) {}
        return 250;
    }

    function getMySpeed() {
        try { return geofs.animation.values.kias || 250; } catch (e) { return 250; }
    }

    function getDistance(pos1, pos2) {
        if (!pos1 || !pos2) return Infinity;
        const dLat = (pos2[0] - pos1[0]) * Math.PI / 180;
        const dLon = (pos2[1] - pos1[1]) * Math.PI / 180;
        const a = Math.sin(dLat/2)**2 + Math.cos(pos1[0]*Math.PI/180)*Math.cos(pos2[0]*Math.PI/180)*Math.sin(dLon/2)**2;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const ground = 6371000 * c;
        const altDiff = (pos2[2]||0) - (pos1[2]||0);
        return Math.sqrt(ground*ground + altDiff*altDiff);
    }

    function getBearing(from, to) {
        const lat1 = from[0]*Math.PI/180, lat2 = to[0]*Math.PI/180;
        const dLon = (to[1]-from[1])*Math.PI/180;
        const y = Math.sin(dLon)*Math.cos(lat2);
        const x = Math.cos(lat1)*Math.sin(lat2) - Math.sin(lat1)*Math.cos(lat2)*Math.cos(dLon);
        return ((Math.atan2(y,x)*180/Math.PI)+360)%360;
    }

    function findNearestPlayer() {
        const myPos = getMyPosition();
        const users = window.multiplayer.visibleUsers;
        if (!users || !myPos) return null;
        let nearestId = null, nearestDist = Infinity;
        for (const id in users) {
            if (String(id) === String(window.multiplayer.myId)) continue;
            const u = users[id];
            if ((u.callsign||"").toLowerCase().includes("foo")) continue;
            const pos = getTargetPosition(id);
            if (!pos) continue;
            const d = getDistance(myPos, pos);
            if (d < nearestDist) { nearestDist = d; nearestId = id; }
        }
        return nearestId;
    }

    function updateStatusBox(html) {
        const infoBox = document.getElementById('mp-status-info');
        if (infoBox) infoBox.innerHTML = html;
    }

    // === AFTERBURNER ===
    function setAfterBurnerMultiplier(multiplier) {
        try {
            const engines = geofs.aircraft.instance.engines;
            if (!engines || engines.length === 0) return;
            for (let i = 0; i < engines.length; i++) {
                const eng = engines[i];
                if (eng.afterBurnerThrust === undefined) continue;
                if (originalAfterBurnerValues[i] === undefined) {
                    originalAfterBurnerValues[i] = eng.afterBurnerThrust;
                }
                eng.afterBurnerThrust = originalAfterBurnerValues[i] * multiplier;
            }
            if (multiplier > 1 && !afterBurnerBoosted) afterBurnerBoosted = true;
            else if (multiplier === 1 && afterBurnerBoosted) afterBurnerBoosted = false;
        } catch (e) {}
    }

    // === Formation Control Loop ===
    function updateFollow() {
        let currentTargetId = targetId;
        if (!currentTargetId) {
            currentTargetId = findNearestPlayer();
            if (!currentTargetId) {
                updateStatusBox("❌ No real players found.");
                hasCurrentPos = false;
                return;
            }
        }

        const myPos = getMyPosition();
        const targetPos = getTargetPosition(currentTargetId);
        
        if (!myPos || !targetPos) {
            updateStatusBox("⚠️ Target lost...");
            hasCurrentPos = false;
            return;
        }

        updateMyRelativePosition(myPos, targetPos);

        const targetHeading = targetPos[3] || 0;
        let targetAltMeters = targetPos[2] || 0;
        const targetSpeedKnots = Math.max(50, getTargetSpeed(currentTargetId)); // Min 50 to prevent stalling on the ground
        const mySpeed = getMySpeed();
        if (targetAltMeters < 50) targetAltMeters = 50;
        
        // === FORMATION LOGIC (No more 180-flips) ===
        // Calculate error margin
        const errF = offsetForward - rawRelForward; // Positive = I need to go forward, Negative = I need to fall back
        const errR = offsetRight - rawRelRight;     // Positive = I need to go right, Negative = I need to go left
        const errA = offsetUp - rawRelAlt;          // Altitude error
        
        const distError = Math.sqrt(errF*errF + errR*errR);
        const myDistToGoal = getDistance(myPos, [targetPos[0], targetPos[1], targetPos[2] + offsetUp]);
        
        // 1. HEADING LOGIC (Pure Pursuit with minimized error)
        // NEVER fly more than 60 degrees from target trajectory.
        let angleToGoal = Math.atan2(errR, errF) * 180 / Math.PI;
        let maxTurn = 60; // Max 60 degrees deviation
        let clampedAngle = Math.max(-maxTurn, Math.min(maxTurn, angleToGoal));
        let desiredHeading = (targetHeading + clampedAngle + 360) % 360;
        let headingMode = "Formation Intercept";
        
        // 2. SPEED LOGIC (BASED on front/behind Error)
        let desiredSpeed;
        let speedModeText = "";
        
        if (myDistToGoal > targetRange) {
            // Out of range: overtake 
            setAfterBurnerMultiplier(2);
            desiredSpeed = manualSpeed > 0 ? manualSpeed : Math.min(targetSpeedKnots + 200, 999);
            speedModeText = "🔥 AB x2 • Full power";
            headingMode = "On the way (Out of range)";
        } else {
            setAfterBurnerMultiplier(1);
            
            if (distError < 30) {
                // Very close by: exact match
                desiredSpeed = targetSpeedKnots;
                speedModeText = "In formation • exact match";
                headingMode = "Station Keeping";
            } else {
                // In range: Change speed based on errF
                // If errF is negative (too far upfront), brake!
                // If errF is positive (too far behind), accelerate!
                let rangeRatio = distError / targetRange;
                let cruiseSpeed = manualSpeed > 0 ? manualSpeed : Math.min(targetSpeedKnots + 100, 600);
                let closeSpeed = targetSpeedKnots + (errF * 0.5); // 0.5 knots per meter of error
                
                desiredSpeed = (cruiseSpeed * rangeRatio) + (closeSpeed * (1 - rangeRatio));
                
                if (desiredSpeed < 140) desiredSpeed = 140;
                if (desiredSpeed > 999) desiredSpeed = 999;
                
                if (errF < -30) speedModeText = "Decelerate (Target catching up)";
                else if (errF > 30) speedModeText = "Accelerate (To position)";
                else speedModeText = "Stabilize";
            }
        }

        // 3. ALTITUDE LOGIC
        const desiredAltFeet = (targetAltMeters + offsetUp) * 3.28084;

        // === AUTOPILOT CONTROL ===
        try {
            const ap = window.geofs.autopilot;
            if (ap) {
                if (!ap.on) ap.turnOn();
                if (ap.mode !== "HDG") ap.setMode("HDG");
                if (ap.speedMode !== "knots") ap.setSpeedMode("knots");
                ap.setCourse(desiredHeading);
                ap.setAltitude(desiredAltFeet);
                ap.setSpeed(desiredSpeed);
            }
        } catch (e) {}

        // === STATUS BOX ===
        try {
            const users = window.multiplayer.visibleUsers;
            const targetUser = (users && users[currentTargetId]) ? users[currentTargetId] : null;
            const name = targetUser ? (targetUser.callsign || "Unknown") : "Unknown";
            const aircraft = targetUser ? (targetUser.aircraftName || "Unknown") : "Unknown";
            const abStatus = afterBurnerBoosted ? '<span style="color:#ff5722;font-weight:bold;">🔥 AB x2 ACTIVE</span>' : '<span style="color:#4caf50;">✈ AB normal</span>';
            const rangeStatus = myDistToGoal < targetRange 
                ? '<span style="color:#4caf50">● IN RANGE</span>' 
                : '<span style="color:#ff9800">○ OUT OF RANGE</span>';
            
            updateStatusBox(`
                <div style="text-align:left; line-height:1.6;">
                    <div style="font-size:13px; font-weight:bold; color:#fff;">🎯 ${name}</div>
                    <div style="font-size:10px; color:#aaa; margin-bottom:4px;">✈ ${aircraft}</div>
                    
                    <div style="display:flex; justify-content:space-between; font-size:11px;">
                        <span>Distance to target:</span> 
                        <b style="color:#4fc3f7">${Math.round(myDistToGoal)} m</b>
                    </div>
                    <div style="display:flex; justify-content:space-between; font-size:11px;">
                        <span>Target speed:</span> 
                        <b>${Math.round(targetSpeedKnots)} kts</b>
                    </div>
                    <div style="display:flex; justify-content:space-between; font-size:11px;">
                        <span>My speed:</span> 
                        <b>${Math.round(mySpeed)} kts</b>
                    </div>
                    
                    <div style="margin-top:6px; padding-top:6px; border-top:1px solid #444; font-size:11px;">
                        ${rangeStatus} <span style="color:#888;">(${targetRange}m)</span><br>
                        ${abStatus}<br>
                        <span style="color:#4fc3f7;">📍 ${headingMode}</span><br>
                        <span style="color:#ffeb3b;">⚙️ ${speedModeText}</span>
                    </div>
                </div>
            `);
        } catch (e) {}
    }

    function toggleFollow() {
        const btn = document.getElementById('mp-toggle-btn');
        const select = document.getElementById('mp-target-select');
        
        if (timer) {
            clearInterval(timer);
            timer = null;
            stopCanvasLoop();
            setAfterBurnerMultiplier(1);
            hasCurrentPos = false;
            try { if (window.geofs.autopilot.on) window.geofs.autopilot.turnOff(); } catch(e) {}
            btn.textContent = "▶ Start Follow";
            btn.style.background = "#27ae60";
            updateStatusBox("⏸️ Inactive. Click Start.");
        } else {
            const selectedTarget = select.value;
            targetId = (selectedTarget === 'nearest') ? null : selectedTarget;
            originalAfterBurnerValues = [];
            btn.textContent = "⏹ Stop Follow";
            btn.style.background = "#c0392b";
            timer = setInterval(updateFollow, 100);
            startCanvasLoop();
            updateFollow();
        }
    }

    function init() {
        if (typeof window.geofs === 'undefined' || !window.geofs.api) {
            setTimeout(init, 1000);
            return;
        }
        createUI();
        populatePlayerList();
        setInterval(populatePlayerList, 5000);
        console.log("%c[Follow V17] Formation Logic active!", "color:#ff9f43; font-weight:bold;");
    }

    if (window.__mpFollowCleanup) {
        try { window.__mpFollowCleanup(); } catch(e) {}
    }
    window.__mpFollowCleanup = () => {
        if (timer) clearInterval(timer);
        stopCanvasLoop();
        setAfterBurnerMultiplier(1);
        const panel = document.getElementById('mp-follow-panel');
        if (panel) panel.remove();
    };

    init();
})();
