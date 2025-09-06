# 🐛 Debugging Drag & Drop - Step by Step

## 🔍 **Immediate Testing Steps**

### **Step 1: Start the App**
```bash
npm run dev
```
Open http://localhost:5173 in your browser

### **Step 2: Open Developer Console**
- Press **F12** or **Ctrl+Shift+I**
- Go to **Console** tab
- Clear any existing messages

### **Step 3: Test Node Creation (Bypass Drag & Drop)**
**First, let's test if the core node system works:**

1. **Look for the test panel** (bottom left corner) with "🧪 Drag & Drop Test"
2. **Click "Add Node" button** (blue button)
3. **Expected result**: 
   - Console should show: `🎯 Adding node directly...`
   - Console should show: `✅ Direct node added. Total nodes: X`
   - Debug panel (top right) should show `Nodes: 1`
   - **You should see a node appear on the canvas**

**If this works**: ✅ Core node system is working  
**If this fails**: ❌ Core node system is broken

### **Step 4: Test Basic Drag & Drop**
**Test the test component drag/drop:**

1. In the test panel, **drag the "🎯 Drag Me (Test)" box**
2. **Drop it on "📦 Drop Here (Test)"**
3. **Expected result**:
   - Console: `🖱️ Test drag started`  
   - Console: `📦 Test drop received: drag-data`
   - Console: `➕ Adding test node...`
   - Console: `✅ Node added. Total nodes: X`
   - **Node should appear on canvas**

**If this works**: ✅ Basic drag/drop is working  
**If this fails**: ❌ Browser drag/drop is broken

### **Step 5: Test Sidebar Drag & Drop**
**Test the actual sidebar components:**

1. **Expand a category** in the left sidebar (click on "Agents", "Models", or "Tools")
2. **Drag any component** (e.g., "LLM Agent") 
3. **Watch console for**:
   - `DraggableItem drag started: LLM Agent`
   - `Drag started for: LLM Agent`

4. **Drag over the main canvas** (center area)
5. **Watch console for**:
   - `🖱️ DRAG OVER CANVAS` (should repeat while dragging)
   - Visual feedback box should appear following your cursor

6. **Drop on the canvas**
7. **Watch console for**:
   - `🎯 DROP EVENT RECEIVED!`
   - `📦 Got drag data...` or `📦 No dataTransfer data, using store:`
   - `✨ Creating new node:`
   - `✅ Node added to store successfully`

**If you see all these messages**: ✅ Sidebar drag/drop is working  
**If any message is missing**: ❌ There's an issue at that step

## 🚨 **Common Issues & Solutions**

### **Issue 1: No drag messages at all**
**Problem**: Draggable elements not working  
**Check**: Are the components actually marked as `draggable={true}`?

### **Issue 2: Drag works but no drop messages**
**Problem**: Drop zone not receiving events  
**Check**: Are drop handlers attached to the right elements?

### **Issue 3: Drop messages but no nodes appear**
**Problem**: Store/ReactFlow sync issue  
**Check**: Does "Add Node" button work? If yes, it's a drag/drop data issue.

### **Issue 4: Nodes appear but in wrong position**
**Problem**: screenToFlowPosition not working  
**Check**: Console errors about ReactFlow context?

## 📋 **What to Report Back**

Please run through these steps and tell me:

1. **Does Step 3 work?** (Add Node button creates visible nodes)
2. **Does Step 4 work?** (Test drag/drop creates nodes) 
3. **Does Step 5 work?** (Sidebar drag/drop creates nodes)
4. **What console messages do you see?** (copy/paste the exact messages)
5. **Any error messages?** (red text in console)

## 🔧 **Quick Fixes to Try**

If nodes aren't appearing but console shows success:

1. **Try zooming out** on the canvas (mouse wheel)
2. **Try clicking the "fit view" button** in ReactFlow controls
3. **Check if nodes are created but positioned off-screen**

The debug panel shows the real node count, so if it increases but you don't see nodes, it's likely a positioning or rendering issue.

---

**Goal**: Get Step 3 working first (direct node addition), then work through the drag/drop chain step by step.