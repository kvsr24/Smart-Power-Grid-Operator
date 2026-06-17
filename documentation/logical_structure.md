# # ─── ･ ｡ﾟ☆: *. Logical Structure: Smart-Grid Mitigation Agent .* :☆ﾟ. ───

## 1. System Architecture Overview ( 🖥️  )
The application is structured into three discrete layers:
* **Telemetry & Simulation Layer (Data) [  •ᴗ• ]:** An in-memory runtime array tracking sector health (voltage, load, status).
* **MCP Server Layer (Tools) :** An Express web framework environment exposing operational capabilities as JSON API schemas.
* **Agentic Orchestration Layer (Brain):** The Gemini validation loop that monitors metrics, runs load calculations, and triggers mutations via API tools.

---

## 2. In-Memory Data Models (｡•̀ᴗ-)✧
The application lifecycle updates and reads from a structural array tracking regional sectors across Los Angeles.

### Node Attributes 
* `node_id` (String) ── e.g., "ZONE_LA_DOWNTOWN_01"
* `sector` (String) ── Geographic area.
* `current_load_mw` (Number) ── Active power consumption.
* `max_capacity_mw` (Number) ── Maximum safe limit.
* `status` (String) ── 'NORMAL' or 'CRITICAL_OVERLOAD'.

---

## 3. MCP Tool Endpoints ( •͈ᴗ•͈)
The agent interacts with the environment through two specific JSON endpoints:

### 3.1 Get Telemetry 
* **Protocol:** `GET /mcp/tools/get_grid_telemetry`
* **Purpose:** Returns an array of all active grid nodes currently in a `CRITICAL_OVERLOAD` state. 

### 3.2 Execute Power Reroute 
* **Protocol:** `POST /mcp/tools/execute_power_reroute`
* **Payload Structure:**
```json
{
  "source_node_id": "string",
  "target_node_id": "string",
  "transfer_amount_mw": 0.0
}