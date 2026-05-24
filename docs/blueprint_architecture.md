# Hack Hardware Blueprints: Architectural Design & Implementation

This document details the architecture, design, and rendering mechanisms of the high-fidelity interactive blueprints implemented across the Nand-to-Tetris educational platform. The goal is to provide a complete understanding of how the visual simulations map to actual physical hardware components, helping students grasp computer engineering principles easily.

---

## 🔌 Layer-by-Layer Architecture & Signal Flow

### 1. Layer 1: Silicon CMOS Transistor Blueprints
* **File Reference:** [Layer1_Gates.tsx](file:///Users/kanon.che/Documents/nand-2-tertis/src/components/layers/Layer1_Gates.tsx)
* **Core Logic Function:** `renderBlueprintSVG()`
* **Overview:** 
  Visualizes how basic logic gates (NOT, NAND, AND) are synthesized physically using CMOS (Complementary Metal-Oxide-Semiconductor) transistors (NMOS and PMOS) rather than viewing them as abstract boolean shapes.
* **Wiring & Transistor Dynamics:**
  - **NOT Gate (2 Transistors):** Uses 1 PMOS (pull-up to VDD) and 1 NMOS (pull-down to GND). When input is `HIGH`, NMOS is active, routing Output to GND (`LOW`). When input is `LOW`, PMOS is active, routing Output to VDD (`HIGH`).
  - **NAND Gate (4 Transistors):** Uses 2 PMOS transistors in parallel (pull-up) and 2 NMOS transistors in series (pull-down). If both inputs are `HIGH`, the series NMOS path conducts, grounding the Output.
  - **AND Gate (6 Transistors):** Combines a NAND gate structure with an inverter (NOT gate) to invert the NAND output.
* **Interactive Elements:**
  Clicking the input toggles (`A`, `B`) immediately activates/deactivates the NMOS/PMOS gate channels, changing wire color highlights in real-time.

---

### 2. Layer 2: Arithmetic Logic Unit (ALU) Gate-Level Blueprint
* **File Reference:** [Layer2_ALU.tsx](file:///Users/kanon.che/Documents/nand-2-tertis/src/components/layers/Layer2_ALU.tsx)
* **Core Logic Function:** `renderAluBlueprintSVG()`
* **Overview:**
  Illustrates the internal gate wiring of the custom Hack ALU, showing how 6 control switches manipulate two 8-bit inputs through series multiplexers and computing chips.
* **Component Blocks & Wires:**
  - **Zeroing Muxes (`zx`, `zy`):** Multiplexers that select between the original input bus and a constant zero bus.
  - **Negation Muxes (`nx`, `ny`):** Multiplexers that choose between the original signal and its bitwise inverted counterpart.
  - **Function Selector Mux (`f`):** Choose between two computational blocks: bitwise AND (`AND8`) and addition (`ADD8`).
  - **Output Negation Mux (`no`):** Chooses between the computed ALU output and its bitwise inverted value.
  - **Flag Evaluators (`zr`, `ng`):** Sub-circuits that compute if the final output equals zero (`zr`) or has its MSB set to 1 (`ng`).
* **Interactive Elements:**
  Students can click directly on any of the **Mux gates** inside the SVG to toggle control signals (`zx`, `nx`, etc.) dynamically, watching values adjust across intermediate wires.

---

### 3. Layer 3: 1-Bit Register Sequential Logic Blueprint
* **File Reference:** [Layer3_Memory.tsx](file:///Users/kanon.che/Documents/nand-2-tertis/src/components/layers/Layer3_Memory.tsx)
* **Core Logic Function:** `renderRegisterBlueprintSVG()`
* **Overview:**
  Demonstrates how a single bit is stored using a combination of a Multiplexer (Mux) and a D-Flip-Flop (DFF), highlighting the fundamental loop that differentiates sequential logic from combinational logic.
* **Feedback Loop Mechanics:**
  - **Input Selector (Mux):** Selects between the new data input `IN` (when `LOAD = 1`) and the current stored bit value fed back from the DFF output `Q` (when `LOAD = 0`).
  - **Storage Block (DFF):** Updates its memory state to the Mux output strictly on the **rising edge** of the clock terminal (`CLK`).
  - **Feedback Path:** A physical connection routing the output of DFF `Q` back to input pin `A` of the Mux, glowing dynamically to show data recycling.
* **Interactive Elements:**
  Students can click the `IN` and `LOAD` terminals on the SVG to toggle signals, and click the `CLK` block to trigger a manual clock tick.

---

### 4. Layer 4: Hacked CPU Architecture Blueprint
* **File Reference:** [Layer4_CPU.tsx](file:///Users/kanon.che/Documents/nand-2-tertis/src/components/layers/Layer4_CPU.tsx)
* **Core Logic Function:** `renderCpuBlueprintSVG()`
* **Overview:**
  A cinematic, widescreen schematic illustrating how instruction fetches, decodes, register writes, memory routes, and branch jumps are executed inside the HACK processor.
* **Sub-Modules & Pipelines:**
  - **ROM:** Holds instruction programs, outputting commands into the central bus.
  - **Decoder:** Reads the opcode and emits control lines to the registers, ALU, and Jump Logic.
  - **Mux A:** Selects whether the A-Register is loaded with an instruction constant or the ALU computation output.
  - **A-Register & D-Register:** General-purpose address and data registers that store intermediate computation values.
  - **Mux AM:** Selects whether the ALU processes A-Register values or RAM Memory data.
  - **ALU:** Executes arithmetic/logical tasks, emitting computation outputs and status flags.
  - **Jump Logic:** Evaluates ALU status flags (`zr`, `ng`) against instruction jump bits to decide if `LOAD` is triggered on the PC.
  - **Program Counter (PC):** Holds execution addresses, loading A-Register values when JUMP conditions succeed, otherwise incrementing (`PC = PC + 1`).
* **Interactive Elements:**
  Supports dynamic micro-step cycles. Wires and registers glow dynamically, showing signal pathways based on active operations (e.g., `@val` loads, `D=A` routing, math calculations, and branch jumps).

---

## 🎨 Vector SVG & Neon Glowing CSS Techniques

To achieve a premium dark-cyberpunk look that wows high school students, the SVGs are configured with dynamic vector styling and keyframe micro-animations:

### 1. Neon Glowing Filters
Using SVG `<defs>`, a Gaussian blur is merged with the source graphics to create an active glowing state for wires and chips:
```xml
<defs>
  <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur stdDeviation="3" result="blur" />
    <feMerge>
      <feMergeNode in="blur" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
</defs>
```

### 2. Animated Signal Flow Wires
Active buses and wires are animated using dashed strokes that slide horizontally/vertically to indicate electric current flow:
```css
@keyframes signalFlow {
  to {
    stroke-dashoffset: -20;
  }
}
.animate-signal {
  stroke-dasharray: 6 4;
  animation: signalFlow 1.5s linear infinite;
}
```

### 3. Dynamic Color Coding
- **Cyan (`#06b6d4`):** Primary inputs, instruction values, A-Register pipelines.
- **Pink (`#ec4899`):** Computational ALU loops, D-Register values, and mathematical feedback.
- **Green (`#10b981`):** Write approvals (`LOAD = 1`), decoded control signals, and successful jumps.
- **Purple (`#a855f7`):** System Clock pulse networks, PC addresses, and timing paths.
