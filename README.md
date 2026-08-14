# BETA GeoFS Multiplayer Auto-Follow Add-on

A formation flying and multiplayer auto-follow add-on for **GeoFS**.

The add-on allows you to select another multiplayer player and automatically maintain a configurable formation position relative to their aircraft. It continuously adjusts heading, speed, and altitude to keep you in formation.

<img width="348" height="872" alt="image" src="https://github.com/user-attachments/assets/2e9a0388-892c-4040-a6d8-5ccb90ce636f" />

## Features

- 🎯 Automatically follow another multiplayer player
- 👥 Select a specific player or automatically follow the nearest player
- ✈️ Configurable formation position
- ↔️ Adjust front/back and left/right offsets
- ⬆️ Adjust altitude offset
- 🗺️ Interactive formation position display
- 📏 Configurable target range
- 🚀 Automatic afterburner boost when outside the target range
- ⚙️ Dynamic speed adjustment based on your position
- 🧭 Formation intercept and station keeping logic
- 📡 Continuously tracks multiplayer player positions
- 🎮 Uses GeoFS autopilot for heading, altitude, and speed control
- 🔄 Automatic multiplayer player list refresh
- 📊 Live status information showing distance, speed, range, and formation mode
- ✋ Braking "B" faster decceleration  (*BETA*)
- ⚖️ PID system (can be changed)       (*BETA*)
-    Less overshoot                      (*BETA*)

## Formation Position

The interactive position display allows you to drag your desired formation position around the target aircraft.

You can control:

- **Front / Back**
- **Left / Right**
- **Altitude**

The current aircraft position is also displayed on the formation map, making it easier to see how far you are from your desired position.

## Smart Formation Logic

The add-on uses different control modes depending on your distance from the target.

### Out of Range

When you are outside the configured target range:

- Afterburner thrust is increased to **2x**
- The aircraft accelerates toward the formation
- The system uses formation intercept logic to avoid unnecessary 180° turns

### In Range

Once inside the target range, the system switches to formation control.

Speed is continuously adjusted based on the position error:

- Too far behind: accelerate
- Too far ahead: decelerate
- Close to the desired position: stabilize
- Very close: match the target's speed

## Position Smoothing

The relative position displayed on the formation map is smoothed to reduce jitter from multiplayer position updates.

This provides a more stable visual representation while following another aircraft.

## Player Tracking

The add-on reads the currently visible multiplayer players and allows you to:

- Select a specific player
- Automatically select the nearest player
- View the target's callsign
- View the target's aircraft
- View the target's distance
- View the target's speed

The player list automatically refreshes every 5 seconds.

## Great for Formation Flying

This add-on is designed for **formation flying in GeoFS**, making it easier to maintain a stable position alongside another player without manually controlling every adjustment.

Whether you want to fly alongside friends, practice formation flying, or create coordinated multiplayer formations, the auto-follow system handles the basic positioning and speed control for you.
