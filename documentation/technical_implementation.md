# ─── ⋆⋅☆⋅⋆ ─── TECHNICAL IMPLEMENTATION ─── ⋆⋅☆⋅⋆ ───
### "Step-by-Step Code Configuration Blueprint"

## 1. Backend REST Endpoints ꒰ ˚୨୧⋆ ꒱
The backend infrastructure is built purely on Node.js using an Express framework layer. It natively exposes three production routes:

### A. Core View Controller: `GET /`
Generates a raw string payload by iterating over the data array. The system evaluates progress bar percentages natively using this exact mathematical equation:

$$\text{Progress Width \%} = \min\left(\left(\frac{\text{current\_load\_mw}}{\text{max\_capacity\_mw}}\right) \times 100, 100\right)$$

### B. Telemetry Filtering: `GET /mcp/tools/get_grid_telemetry`
Filters the database array in real-time. It returns a pure JSON array containing only structural entries that meet the logical criteria: `node.status === "CRITICAL_OVERLOAD"`.

### C. Mitigation Rerouter: `POST /mcp/tools/execute_power_reroute`
Accepts incoming payloads matching parameters `source_node_id`, `target_node_id`, and `transfer_amount_mw`. It subtracts load from the source, appends it to the destination, and immediately forces a state recalculation check against maximum structural capacities.

---

## 2. Frontend Interface & UI Styles ꒰ 🎨 (｡>﹏<｡) ꒱
The display layer strictly avoids heavy third-party code packages, utilizing raw CSS selectors to handle operational feedback:

* **Global Theme:** Viewport styling renders a deep dark purple background (`#0d0213`) contrasted against vibrant neon hot pink accents (`#ff007f`).
* **Normal State Handling:** Switches border properties to a solid teal glow outline (`#00ffcc`) to show optimal grid conditions.
* **Overload State Handling:** Forces container layers into an infinite CSS keyframe alert loops:

```css
@keyframes blink {
    0%, 100% { box-shadow: 0 0 15px rgba(255, 0, 85, 0.4); }
    50% { box-shadow: 0 0 30px rgba(255, 0, 85, 0.8); }
}