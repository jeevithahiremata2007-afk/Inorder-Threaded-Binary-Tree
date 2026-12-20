/* ============================================================================
   Inorder Threaded Binary Tree for Low-Power IoT Nodes
   Real Data Structure Implementation, SVG Renderer & Interactive Controller
   ============================================================================ */

"use strict";

// ----------------------------------------------------------------------------
// 1. Core Threaded Binary Tree Data Structure & Required Algorithms
// ----------------------------------------------------------------------------

/**
 * Creates a node for a binary tree / doubly inorder-threaded binary tree.
 * Tag convention:
 *   ltag = 0 -> left points to a real left child
 *   ltag = 1 -> left points to the inorder predecessor thread (or NULL)
 *   rtag = 0 -> right points to a real right child
 *   rtag = 1 -> right points to the inorder successor thread (or NULL)
 */
function createNode(data, left = null, right = null, ltag = 0, rtag = 0) {
  return {
    data,
    left,
    right,
    ltag,
    rtag,
  };
}

/**
 * Constructs the exact 6-node binary tree required by the project:
 *
 *                  40
 *                /    \
 *              20      50
 *             /  \       \
 *            10   30      60
 */
function buildTree() {
  const n10 = createNode(10);
  const n30 = createNode(30);
  const n20 = createNode(20, n10, n30, 0, 0);
  const n60 = createNode(60);
  const n50 = createNode(50, null, n60, 0, 0);
  const root = createNode(40, n20, n50, 0, 0);
  return root;
}

/**
 * Converts an ordinary binary tree into a doubly inorder-threaded binary tree.
 *
 * NOTE: Only this ONE-TIME conversion step identifies the inorder sequence of
 * existing nodes so missing child pointers can be linked to their predecessor
 * and successor. The final traversal functions (`inorderSuccessor` and
 * `traverseInorderThreaded`) use ZERO recursion and ZERO auxiliary stack.
 */
function convertToThreaded(root) {
  if (!root) {
    return null;
  }

  // One-time iterative inorder collection of node references
  const inorderNodes = [];
  const tempStack = [];
  let cursor = root;

  while (cursor !== null || tempStack.length > 0) {
    while (cursor !== null) {
      tempStack.push(cursor);
      cursor = cursor.left;
    }
    cursor = tempStack.pop();
    inorderNodes.push(cursor);
    cursor = cursor.right;
  }

  // Apply doubly inorder-threading rules in place
  for (let i = 0; i < inorderNodes.length; i += 1) {
    const node = inorderNodes[i];
    const predecessor = i > 0 ? inorderNodes[i - 1] : null;
    const successor = i < inorderNodes.length - 1 ? inorderNodes[i + 1] : null;

    if (node.left === null) {
      node.left = predecessor;
      node.ltag = 1; // Thread pointing to inorder predecessor (or NULL for first node)
    } else {
      node.ltag = 0; // Real left child pointer
    }

    if (node.right === null) {
      node.right = successor;
      node.rtag = 1; // Thread pointing to inorder successor (or NULL for last node)
    } else {
      node.rtag = 0; // Real right child pointer
    }
  }

  return root;
}

/**
 * Finds the inorder successor of a given node in an inorder-threaded tree.
 * Direct JavaScript equivalent of the C function:
 *
 *   NODE *inorderSuccessor(NODE *ptr) {
 *       if (ptr->rtag == 1)
 *           return ptr->right;
 *       ptr = ptr->right;
 *       while (ptr->ltag == 0)
 *           ptr = ptr->left;
 *       return ptr;
 *   }
 *
 * Uses NO recursion and NO auxiliary stack.
 */
function inorderSuccessor(ptr) {
  if (!ptr) {
    return null;
  }

  // Case 1: right pointer is already a thread to the inorder successor
  if (ptr.rtag === 1) {
    return ptr.right;
  }

  // Case 2: move to right child, then follow real left links (ltag === 0)
  let current = ptr.right;
  while (current !== null && current.ltag === 0 && current.left !== null) {
    current = current.left;
  }

  return current;
}

/**
 * Performs a full inorder traversal of the threaded binary tree.
 * Uses NO recursion and NO auxiliary stack.
 * Returns an array of visited NODE objects in inorder sequence.
 */
function traverseInorderThreaded(root) {
  if (!root) {
    return [];
  }

  const visited = [];

  // Step 1: start at the leftmost node using only real left child links
  let current = root;
  while (current.ltag === 0 && current.left !== null) {
    current = current.left;
  }

  // Step 2: advance strictly via inorderSuccessor() until NULL
  while (current !== null) {
    visited.push(current);
    current = inorderSuccessor(current);
  }

  return visited;
}

/**
 * Generates row data for the Thread Pointer Table directly from the threaded
 * binary tree using `traverseInorderThreaded()` (stack-free & recursion-free).
 */
function generatePointerTableData(root) {
  const nodes = traverseInorderThreaded(root);

  return nodes.map((node) => ({
    node: node.data,
    leftPointer: node.left ? String(node.left.data) : "NULL",
    ltag: node.ltag,
    rightPointer: node.right ? String(node.right.data) : "NULL",
    rtag: node.rtag,
    leftType: node.ltag === 0 ? "Child" : node.left ? "Predecessor Thread" : "NULL (First Node)",
    rightType: node.rtag === 0 ? "Child" : node.right ? "Successor Thread" : "NULL (Last Node)",
  }));
}

/**
 * Helper to look up a node by value in the threaded tree (non-recursive).
 */
function findNodeByValue(root, value) {
  const nodes = traverseInorderThreaded(root);
  return nodes.find((n) => n.data === value) || null;
}

/**
 * Computes step-by-step trace records for the interactive traversal player,
 * derived directly from executing `inorderSuccessor()` on the threaded tree.
 */
function buildTraversalSteps(root) {
  if (!root) {
    return [];
  }

  const steps = [];
  const initPath = [];
  let current = root;

  // Record initial descent from root to leftmost node
  while (current.ltag === 0 && current.left !== null) {
    initPath.push({ from: current.data, to: current.left.data, kind: "child" });
    current = current.left;
  }

  const sequenceSoFar = [];

  while (current !== null) {
    sequenceSoFar.push(current.data);
    const nextNode = inorderSuccessor(current);
    const pathEdges = [];
    let ruleLabel = "";
    let explanation = "";

    if (current.rtag === 1) {
      ruleLabel = `rtag == 1 → Follow right thread`;
      if (nextNode) {
        pathEdges.push({ from: current.data, to: nextNode.data, kind: "succ-thread" });
        explanation = `Node ${current.data} has rtag = 1, so its right pointer is a successor thread pointing directly to node ${nextNode.data}.`;
      } else {
        pathEdges.push({ from: current.data, to: "NULL-R", kind: "succ-thread" });
        explanation = `Node ${current.data} has rtag = 1 and right = NULL. Traversal is complete!`;
      }
    } else {
      ruleLabel = `rtag == 0 → Right child, then leftmost (ltag == 0)`;
      pathEdges.push({ from: current.data, to: current.right.data, kind: "child" });
      let probe = current.right;
      const walked = [probe.data];
      while (probe.ltag === 0 && probe.left !== null) {
        pathEdges.push({ from: probe.data, to: probe.left.data, kind: "child" });
        probe = probe.left;
        walked.push(probe.data);
      }
      explanation =
        walked.length === 1
          ? `Node ${current.data} has rtag = 0, so step to its right child (${current.right.data}). Since ${probe.data} has ltag = 1, stop immediately — successor is ${probe.data}.`
          : `Node ${current.data} has rtag = 0, so step to right child (${current.right.data}) and follow real left pointers (${walked.join(" → ")}) until ltag = 1. Successor is ${probe.data}.`;
    }

    steps.push({
      stepNumber: steps.length + 1,
      node: current.data,
      nextNode: nextNode ? nextNode.data : null,
      ltag: current.ltag,
      rtag: current.rtag,
      ruleLabel,
      explanation,
      pathToNext: pathEdges,
      initPath: steps.length === 0 ? initPath : [],
      sequence: [...sequenceSoFar],
      stackUsed: 0,
      recursiveCalls: 0,
    });

    current = nextNode;
  }

  return steps;
}

/**
 * Counts ordinary NULL pointers vs threaded reused/remaining NULL pointers
 * dynamically from the real `ordinaryRoot` and `threadedRoot` structures.
 */
function analyzeNullPointers(ordinaryRoot, threadedRoot) {
  // Collect nodes from ordinary tree iteratively
  const ordinaryNodes = [];
  const stack = [ordinaryRoot];
  while (stack.length > 0) {
    const n = stack.pop();
    if (!n) continue;
    ordinaryNodes.push(n);
    if (n.left) stack.push(n.left);
    if (n.right) stack.push(n.right);
  }

  const totalNodes = ordinaryNodes.length;
  const totalPointers = totalNodes * 2;
  let ordinaryNulls = 0;

  ordinaryNodes.forEach((n) => {
    if (n.left === null) ordinaryNulls += 1;
    if (n.right === null) ordinaryNulls += 1;
  });

  const threadedNodes = traverseInorderThreaded(threadedRoot);
  let remainingNulls = 0;
  let realChildren = 0;
  let reusedThreads = 0;
  const slots = [];

  threadedNodes.forEach((n) => {
    // Left slot
    if (n.ltag === 0) {
      realChildren += 1;
      slots.push({ node: n.data, side: "L", kind: "child", label: `→ ${n.left.data} (child)` });
    } else if (n.left !== null) {
      reusedThreads += 1;
      slots.push({ node: n.data, side: "L", kind: "thread", label: `⇢ ${n.left.data} (pred)` });
    } else {
      remainingNulls += 1;
      slots.push({ node: n.data, side: "L", kind: "null", label: "NULL" });
    }

    // Right slot
    if (n.rtag === 0) {
      realChildren += 1;
      slots.push({ node: n.data, side: "R", kind: "child", label: `→ ${n.right.data} (child)` });
    } else if (n.right !== null) {
      reusedThreads += 1;
      slots.push({ node: n.data, side: "R", kind: "thread", label: `⇢ ${n.right.data} (succ)` });
    } else {
      remainingNulls += 1;
      slots.push({ node: n.data, side: "R", kind: "null", label: "NULL" });
    }
  });

  return {
    totalNodes,
    totalPointers,
    ordinaryNulls,
    realChildren,
    reusedThreads,
    remainingNulls,
    slots,
  };
}

// ----------------------------------------------------------------------------
// 2. Application State & Models
// ----------------------------------------------------------------------------

const ordinaryRoot = buildTree();
const threadedRoot = convertToThreaded(buildTree());
const pointerTableData = generatePointerTableData(threadedRoot);
const traversalSteps = buildTraversalSteps(threadedRoot);
const nullAnalysis = analyzeNullPointers(ordinaryRoot, threadedRoot);

// Expose core API for automated verification / console inspection
if (typeof window !== "undefined") {
  window.ITBT = {
    createNode,
    buildTree,
    convertToThreaded,
    inorderSuccessor,
    traverseInorderThreaded,
    generatePointerTableData,
    ordinaryRoot,
    threadedRoot,
    pointerTableData,
    traversalSteps,
    nullAnalysis,
  };
}

const appState = {
  viewMode: "threaded", // "threaded" | "ordinary"
  showThreads: true,
  showTags: true,
  showLabels: true,
  selectedNode: 40,
  // Traversal state: -1 means not started yet; 0..5 are active steps
  stepIndex: -1,
  autoPlayTimer: null,
  highlightedExampleNode: null,
};

// Exact SVG coordinate layout (viewBox 0 0 940 465)
const SVG_NS = "http://www.w3.org/2000/svg";
const NODE_RADIUS = 30;
const NODE_POS = {
  40: { x: 485, y: 78 },
  20: { x: 275, y: 212 },
  50: { x: 685, y: 212 },
  10: { x: 165, y: 356 },
  30: { x: 390, y: 356 },
  60: { x: 785, y: 356 },
};

// ----------------------------------------------------------------------------
// 3. SVG Tree Renderer (Shared by Visualization & Traversal Studio)
// ----------------------------------------------------------------------------

function svgEl(tag, attrs = {}, textContent = null) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => {
    el.setAttribute(k, String(v));
  });
  if (textContent !== null) {
    el.textContent = textContent;
  }
  return el;
}

/**
 * Returns trimmed start/end points between two node centers so solid arrows
 * begin and finish cleanly at each circle's outer boundary.
 */
function lineBetweenRims(p1, p2, rStart = NODE_RADIUS, rEnd = NODE_RADIUS + 4) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.hypot(dx, dy) || 1;
  return {
    x1: p1.x + (dx / dist) * rStart,
    y1: p1.y + (dy / dist) * rStart,
    x2: p2.x - (dx / dist) * rEnd,
    y2: p2.y - (dy / dist) * rEnd,
  };
}

/**
 * Renders either the ordinary or threaded binary tree into the target <svg>.
 */
function renderTreeSvg(svg, options) {
  const {
    viewMode = "threaded",
    showThreads = true,
    showTags = true,
    showLabels = true,
    selectedNode = null,
    activeNode = null,
    visitedNodes = [],
    activeEdges = [],
    completedEdges = [],
    interactiveSelect = false,
    idPrefix = "main",
  } = options;

  while (svg.firstChild) {
    svg.removeChild(svg.firstChild);
  }

  // Definitions (Arrowheads & Glows)
  const defs = svgEl("defs");

  const makeMarker = (id, color) => {
    const marker = svgEl("marker", {
      id: `${idPrefix}-${id}`,
      viewBox: "0 0 10 10",
      refX: "8.5",
      refY: "5",
      markerWidth: "6.5",
      markerHeight: "6.5",
      orient: "auto-start-reverse",
    });
    marker.appendChild(svgEl("path", { d: "M 0 1.2 L 9.5 5 L 0 8.8 z", fill: color }));
    return marker;
  };

  defs.appendChild(makeMarker("arrow-child", "#94a3b8"));
  defs.appendChild(makeMarker("arrow-pred", "#22c55e"));
  defs.appendChild(makeMarker("arrow-succ", "#06b6d4"));
  defs.appendChild(makeMarker("arrow-active", "#22d3ee"));
  defs.appendChild(makeMarker("arrow-null", "#f59e0b"));
  svg.appendChild(defs);

  // Subtle decorative grid dots
  const gridGroup = svgEl("g", { opacity: "0.22" });
  for (let gx = 40; gx < 920; gx += 60) {
    for (let gy = 35; gy < 455; gy += 60) {
      gridGroup.appendChild(svgEl("circle", { cx: gx, cy: gy, r: "1", fill: "#38bdf8" }));
    }
  }
  svg.appendChild(gridGroup);

  const isEdgeIn = (list, from, to) => list.some((e) => e.from === from && e.to === to);

  // 1. Solid Child Pointers (always visible in both views)
  const childEdges = [
    { from: 40, to: 20, side: "L" },
    { from: 40, to: 50, side: "R" },
    { from: 20, to: 10, side: "L" },
    { from: 20, to: 30, side: "R" },
    { from: 50, to: 60, side: "R" },
  ];

  const childLayer = svgEl("g", { class: "child-layer" });
  childEdges.forEach((edge) => {
    const p1 = NODE_POS[edge.from];
    const p2 = NODE_POS[edge.to];
    const pts = lineBetweenRims(p1, p2);
    const isActive = isEdgeIn(activeEdges, edge.from, edge.to);
    const isCompleted = isEdgeIn(completedEdges, edge.from, edge.to);

    const stroke = isActive ? "#22d3ee" : isCompleted ? "#4ade80" : "#94a3b8";
    const marker = isActive ? `url(#${idPrefix}-arrow-active)` : `url(#${idPrefix}-arrow-child)`;

    childLayer.appendChild(
      svgEl("line", {
        x1: pts.x1.toFixed(1),
        y1: pts.y1.toFixed(1),
        x2: pts.x2.toFixed(1),
        y2: pts.y2.toFixed(1),
        stroke,
        "stroke-width": isActive ? "3.8" : "2.4",
        "marker-end": marker,
        class: isActive ? "active-traversal-edge" : "",
      })
    );

    if (showLabels) {
      const mx = (pts.x1 + pts.x2) / 2;
      const my = (pts.y1 + pts.y2) / 2;
      const offsetX = edge.side === "L" ? -13 : 13;
      const offsetY = -7;
      childLayer.appendChild(
        svgEl(
          "text",
          {
            x: (mx + offsetX).toFixed(1),
            y: (my + offsetY).toFixed(1),
            fill: "#cbd5e1",
            "font-family": "Cascadia Code, Consolas, monospace",
            "font-size": "11",
            "font-weight": "700",
            "text-anchor": "middle",
          },
          edge.side
        )
      );
    }
  });
  svg.appendChild(childLayer);

  // 2. Ordinary View: Render all 7 explicit NULL child pointer stubs
  if (viewMode === "ordinary") {
    const nullLayer = svgEl("g", { class: "ordinary-null-layer" });
    const ordinaryNulls = [
      { from: 10, side: "L", tx: 82, ty: 398 },
      { from: 10, side: "R", tx: 224, ty: 398 },
      { from: 30, side: "L", tx: 330, ty: 398 },
      { from: 30, side: "R", tx: 454, ty: 398 },
      { from: 50, side: "L", tx: 605, ty: 264 },
      { from: 60, side: "L", tx: 722, ty: 398 },
      { from: 60, side: "R", tx: 852, ty: 398 },
    ];

    ordinaryNulls.forEach((item) => {
      const p = NODE_POS[item.from];
      const startX = item.side === "L" ? p.x - 18 : p.x + 18;
      const startY = p.y + 24;
      const endX = item.tx;
      const endY = item.ty - 14;

      nullLayer.appendChild(
        svgEl("line", {
          x1: startX,
          y1: startY,
          x2: endX,
          y2: endY,
          stroke: "#f59e0b",
          "stroke-width": "1.8",
          "stroke-dasharray": "4 4",
          "marker-end": `url(#${idPrefix}-arrow-null)`,
        })
      );

      const pill = svgEl("g");
      pill.appendChild(
        svgEl("rect", {
          x: item.tx - 24,
          y: item.ty - 12,
          width: "48",
          height: "24",
          rx: "6",
          fill: "rgba(245, 158, 11, 0.14)",
          stroke: "#f59e0b",
          "stroke-width": "1.4",
        })
      );
      pill.appendChild(
        svgEl(
          "text",
          {
            x: item.tx,
            y: item.ty + 0.5,
            fill: "#fcd34d",
            "font-family": "Cascadia Code, Consolas, monospace",
            "font-size": "10.5",
            "font-weight": "700",
            "text-anchor": "middle",
            "dominant-baseline": "central",
          },
          "NULL"
        )
      );
      nullLayer.appendChild(pill);
    });

    // Count badge in top-left corner of ordinary view
    const info = svgEl("g");
    info.appendChild(
      svgEl("rect", {
        x: "20",
        y: "18",
        width: "212",
        height: "32",
        rx: "8",
        fill: "rgba(245, 158, 11, 0.12)",
        stroke: "rgba(245, 158, 11, 0.45)",
      })
    );
    info.appendChild(
      svgEl(
        "text",
        {
          x: "126",
          y: "34.5",
          fill: "#fcd34d",
          "font-family": "Cascadia Code, Consolas, monospace",
          "font-size": "11.5",
          "font-weight": "700",
          "text-anchor": "middle",
          "dominant-baseline": "central",
        },
        "Ordinary: 7 NULL pointers"
      )
    );
    nullLayer.appendChild(info);
    svg.appendChild(nullLayer);
  }

  // 3. Threaded View: Dashed Green Predecessor & Dashed Cyan Successor Threads
  if (viewMode === "threaded" && showThreads) {
    const threadLayer = svgEl("g", { class: "thread-layer" });

    // Predecessor threads (green, ltag = 1) and Successor threads (cyan, rtag = 1)
    // Curves are carefully routed clear of solid child lines and tag badges.
    const threads = [
      {
        from: 10,
        to: "NULL-L",
        kind: "pred",
        d: "M 134 356 L 87 356",
        label: "L→NULL",
        lx: 111,
        ly: 340,
      },
      {
        from: 10,
        to: 20,
        kind: "succ",
        d: "M 146 330 Q 162 212 241 212",
        label: "R→20",
        lx: 174,
        ly: 238,
      },
      {
        from: 30,
        to: 20,
        kind: "pred",
        d: "M 386 324 Q 368 222 310 212",
        label: "L→20",
        lx: 362,
        ly: 242,
      },
      {
        from: 30,
        to: 40,
        kind: "succ",
        d: "M 406 328 Q 432 162 453 96",
        label: "R→40",
        lx: 432,
        ly: 192,
      },
      {
        from: 50,
        to: 40,
        kind: "pred",
        d: "M 670 184 Q 624 96 520 82",
        label: "L→40",
        lx: 614,
        ly: 112,
      },
      {
        from: 60,
        to: 50,
        kind: "pred",
        d: "M 786 324 Q 786 226 720 212",
        label: "L→50",
        lx: 774,
        ly: 244,
      },
      {
        from: 60,
        to: "NULL-R",
        kind: "succ",
        d: "M 816 356 L 856 356",
        label: "R→NULL",
        lx: 836,
        ly: 340,
      },
    ];

    threads.forEach((t) => {
      const isPred = t.kind === "pred";
      const isActive = isEdgeIn(activeEdges, t.from, t.to);
      const isCompleted = isEdgeIn(completedEdges, t.from, t.to);
      const color = isActive ? "#22d3ee" : isPred ? "#22c55e" : "#06b6d4";
      const marker = isActive
        ? `url(#${idPrefix}-arrow-active)`
        : isPred
        ? `url(#${idPrefix}-arrow-pred)`
        : `url(#${idPrefix}-arrow-succ)`;

      threadLayer.appendChild(
        svgEl("path", {
          d: t.d,
          fill: "none",
          stroke: color,
          "stroke-width": isActive ? "3.8" : isCompleted ? "2.8" : "2.1",
          "stroke-dasharray": isActive ? "8 5" : "6 4.5",
          "marker-end": marker,
          opacity: isActive ? "1" : "0.9",
          class: isActive ? "thread-path-animated active-traversal-edge" : "",
        })
      );

      if (showLabels) {
        const bgW = t.label.length > 5 ? 54 : 42;
        threadLayer.appendChild(
          svgEl("rect", {
            x: t.lx - bgW / 2,
            y: t.ly - 9,
            width: bgW,
            height: 18,
            rx: "5",
            fill: "#07101f",
            stroke: isPred ? "rgba(34, 197, 94, 0.48)" : "rgba(6, 182, 212, 0.48)",
            "stroke-width": "1",
          })
        );
        threadLayer.appendChild(
          svgEl(
            "text",
            {
              x: t.lx,
              y: t.ly + 0.5,
              fill: isPred ? "#4ade80" : "#22d3ee",
              "font-family": "Cascadia Code, Consolas, monospace",
              "font-size": "10",
              "font-weight": "700",
              "text-anchor": "middle",
              "dominant-baseline": "central",
            },
            t.label
          )
        );
      }
    });

    // Two remaining NULL terminus pills (Node 10 left, Node 60 right)
    const nullEnds = [
      { cx: 56, cy: 356, sub: "pred = NULL" },
      { cx: 888, cy: 356, sub: "succ = NULL" },
    ];
    nullEnds.forEach((ne) => {
      threadLayer.appendChild(
        svgEl("rect", {
          x: ne.cx - 28,
          y: ne.cy - 15,
          width: "56",
          height: "30",
          rx: "8",
          fill: "rgba(245, 158, 11, 0.14)",
          stroke: "#f59e0b",
          "stroke-width": "1.6",
        })
      );
      threadLayer.appendChild(
        svgEl(
          "text",
          {
            x: ne.cx,
            y: ne.cy + 0.5,
            fill: "#fcd34d",
            "font-family": "Cascadia Code, Consolas, monospace",
            "font-size": "11",
            "font-weight": "800",
            "text-anchor": "middle",
            "dominant-baseline": "central",
          },
          "NULL"
        )
      );
      if (showLabels) {
        threadLayer.appendChild(
          svgEl(
            "text",
            {
              x: ne.cx,
              y: ne.cy + 27,
              fill: "#94a3b8",
              "font-family": "Segoe UI, system-ui, sans-serif",
              "font-size": "9.5",
              "font-weight": "600",
              "text-anchor": "middle",
            },
            ne.sub
          )
        );
      }
    });

    // Info badge in top-left corner of threaded view
    const info = svgEl("g");
    info.appendChild(
      svgEl("rect", {
        x: "20",
        y: "18",
        width: "242",
        height: "32",
        rx: "8",
        fill: "rgba(34, 197, 94, 0.12)",
        stroke: "rgba(74, 222, 128, 0.45)",
      })
    );
    info.appendChild(
      svgEl(
        "text",
        {
          x: "141",
          y: "34.5",
          fill: "#4ade80",
          "font-family": "Cascadia Code, Consolas, monospace",
          "font-size": "11.5",
          "font-weight": "700",
          "text-anchor": "middle",
          "dominant-baseline": "central",
        },
        "Threaded: 5 reused, 2 NULL"
      )
    );
    threadLayer.appendChild(info);

    svg.appendChild(threadLayer);
  }

  // 4. Render All Six Nodes
  const nodeLayer = svgEl("g", { class: "node-layer" });

  pointerTableData.forEach((row) => {
    const val = row.node;
    const pos = NODE_POS[val];
    const isRoot = val === 40;
    const isSelected = interactiveSelect && selectedNode === val;
    const isActive = activeNode === val;
    const isVisited = visitedNodes.includes(val);

    const group = svgEl("g", {
      class: "node-group",
      "data-node": String(val),
      tabindex: interactiveSelect ? "0" : "-1",
      role: interactiveSelect ? "button" : "presentation",
      "aria-label": `Node ${val}${isRoot ? " (Root)" : ""}`,
    });

    // Pulse ring for active traversal node
    if (isActive) {
      group.appendChild(
        svgEl("circle", {
          cx: pos.x,
          cy: pos.y,
          r: "40",
          fill: "none",
          stroke: "#22d3ee",
          "stroke-width": "2.6",
          class: "pulse-ring",
        })
      );
    }

    // Root outer halo
    if (isRoot && !isActive) {
      group.appendChild(
        svgEl("circle", {
          cx: pos.x,
          cy: pos.y,
          r: "37",
          fill: "none",
          stroke: "rgba(34, 211, 238, 0.35)",
          "stroke-width": "1.6",
          "stroke-dasharray": "4 3",
        })
      );
    }

    // Circle styling
    let fill = "#0f223d";
    let stroke = isRoot ? "#22d3ee" : "#475569";
    let strokeWidth = isRoot ? "3" : "2.2";

    if (isVisited && !isActive) {
      fill = "#0c2d26";
      stroke = "#22c55e";
      strokeWidth = "2.8";
    }
    if (isSelected) {
      fill = "#0e3552";
      stroke = "#22d3ee";
      strokeWidth = "3.4";
    }
    if (isActive) {
      fill = "#0b4661";
      stroke = "#22d3ee";
      strokeWidth = "3.8";
    }

    group.appendChild(
      svgEl("circle", {
        cx: pos.x,
        cy: pos.y,
        r: NODE_RADIUS,
        fill,
        stroke,
        "stroke-width": strokeWidth,
        class: "node-circle",
      })
    );

    // Node data text
    group.appendChild(
      svgEl(
        "text",
        {
          x: pos.x,
          y: pos.y + 1,
          fill: isActive ? "#e0f2fe" : "#f8fafc",
          "font-family": "Cascadia Code, Consolas, monospace",
          "font-size": "18",
          "font-weight": "800",
          "text-anchor": "middle",
          "dominant-baseline": "central",
        },
        String(val)
      )
    );

    // ROOT label neatly above node 40
    if (isRoot) {
      group.appendChild(
        svgEl("rect", {
          x: pos.x - 24,
          y: pos.y - 52,
          width: "48",
          height: "16",
          rx: "8",
          fill: "rgba(6, 182, 212, 0.22)",
          stroke: "rgba(34, 211, 238, 0.55)",
        })
      );
      group.appendChild(
        svgEl(
          "text",
          {
            x: pos.x,
            y: pos.y - 43.5,
            fill: "#22d3ee",
            "font-family": "Segoe UI, system-ui, sans-serif",
            "font-size": "9.5",
            "font-weight": "800",
            "letter-spacing": "0.08em",
            "text-anchor": "middle",
            "dominant-baseline": "central",
          },
          "ROOT"
        )
      );
    }

    // Pointer tag pill below node (only in threaded view when toggled ON)
    if (viewMode === "threaded" && showTags) {
      const tagY = pos.y + 44;
      group.appendChild(
        svgEl("rect", {
          x: pos.x - 36,
          y: tagY - 10,
          width: "72",
          height: "20",
          rx: "6",
          fill: "#07101f",
          stroke: "rgba(148, 163, 184, 0.35)",
          "stroke-width": "1",
        })
      );

      // ltag segment
      group.appendChild(
        svgEl(
          "text",
          {
            x: pos.x - 17,
            y: tagY + 0.5,
            fill: row.ltag === 1 ? "#4ade80" : "#cbd5e1",
            "font-family": "Cascadia Code, Consolas, monospace",
            "font-size": "10",
            "font-weight": "700",
            "text-anchor": "middle",
            "dominant-baseline": "central",
          },
          `L:${row.ltag}`
        )
      );

      // Divider
      group.appendChild(
        svgEl("line", {
          x1: pos.x,
          y1: tagY - 6,
          x2: pos.x,
          y2: tagY + 6,
          stroke: "rgba(148, 163, 184, 0.35)",
          "stroke-width": "1",
        })
      );

      // rtag segment
      group.appendChild(
        svgEl(
          "text",
          {
            x: pos.x + 17,
            y: tagY + 0.5,
            fill: row.rtag === 1 ? "#22d3ee" : "#cbd5e1",
            "font-family": "Cascadia Code, Consolas, monospace",
            "font-size": "10",
            "font-weight": "700",
            "text-anchor": "middle",
            "dominant-baseline": "central",
          },
          `R:${row.rtag}`
        )
      );
    }

    if (interactiveSelect) {
      const handleSelect = () => selectNode(val);
      group.addEventListener("click", handleSelect);
      group.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleSelect();
        }
      });
    }

    nodeLayer.appendChild(group);
  });

  svg.appendChild(nodeLayer);
}

// ----------------------------------------------------------------------------
// 4. UI Rendering Functions
// ----------------------------------------------------------------------------

function renderMainTree() {
  const mainSvg = document.getElementById("mainTreeSvg");
  if (!mainSvg) return;

  renderTreeSvg(mainSvg, {
    viewMode: appState.viewMode,
    showThreads: appState.showThreads,
    showTags: appState.showTags,
    showLabels: appState.showLabels,
    selectedNode: appState.selectedNode,
    activeNode: appState.highlightedExampleNode,
    interactiveSelect: true,
    idPrefix: "main",
  });

  const viewBadge = document.getElementById("inspectorViewBadge");
  if (viewBadge) {
    viewBadge.textContent = appState.viewMode === "threaded" ? "Threaded" : "Ordinary";
    viewBadge.className = appState.viewMode === "threaded" ? "badge badge-cyan" : "badge badge-slate";
  }
}

function renderNodeInspector(nodeVal) {
  const container = document.getElementById("nodeInspector");
  if (!container) return;

  const row = pointerTableData.find((r) => r.node === nodeVal);
  if (!row) return;

  const isRoot = nodeVal === 40;
  const roleLabel = isRoot ? "Root Node" : row.ltag === 1 && row.rtag === 1 ? "Leaf Node" : "Internal Node";

  if (appState.viewMode === "ordinary") {
    const ordNode = findOrdinaryNode(ordinaryRoot, nodeVal);
    const leftVal = ordNode && ordNode.left ? ordNode.left.data : "NULL";
    const rightVal = ordNode && ordNode.right ? ordNode.right.data : "NULL";
    container.innerHTML = `
      <div class="inspector-node-hero">
        <div class="inspector-circle">${nodeVal}</div>
        <div>
          <strong>Node ${nodeVal}</strong>
          <div class="muted-text">${roleLabel} (Ordinary View)</div>
        </div>
      </div>
      <div class="inspector-kv">
        <div class="kv-row">
          <span class="kv-key">left</span>
          <span class="kv-val ${leftVal === "NULL" ? "text-amber" : ""}">${leftVal}</span>
        </div>
        <div class="kv-row">
          <span class="kv-key">right</span>
          <span class="kv-val ${rightVal === "NULL" ? "text-amber" : ""}">${rightVal}</span>
        </div>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div class="inspector-node-hero">
        <div class="inspector-circle">${nodeVal}</div>
        <div>
          <strong>Node ${nodeVal}</strong>
          <div class="muted-text">${roleLabel}</div>
        </div>
      </div>
      <div class="inspector-kv">
        <div class="kv-row">
          <span class="kv-key">left</span>
          <span class="kv-val ${row.leftPointer === "NULL" ? "text-amber" : "text-green"}">${row.leftPointer}</span>
        </div>
        <div class="kv-row">
          <span class="kv-key">ltag</span>
          <span class="kv-val">${row.ltag} <small class="muted-text">(${row.leftType})</small></span>
        </div>
        <div class="kv-row">
          <span class="kv-key">right</span>
          <span class="kv-val ${row.rightPointer === "NULL" ? "text-amber" : "text-cyan"}">${row.rightPointer}</span>
        </div>
        <div class="kv-row">
          <span class="kv-key">rtag</span>
          <span class="kv-val">${row.rtag} <small class="muted-text">(${row.rightType})</small></span>
        </div>
      </div>
    `;
  }

  // Update quick select chips
  document.querySelectorAll("#quickNodeChips .node-chip").forEach((chip) => {
    chip.classList.toggle("active", Number(chip.dataset.node) === nodeVal);
  });

  // Highlight matching table row
  document.querySelectorAll("#pointerTableBody tr").forEach((tr) => {
    tr.classList.toggle("selected-row", Number(tr.dataset.node) === nodeVal);
  });
}

function findOrdinaryNode(root, value) {
  const stack = [root];
  while (stack.length > 0) {
    const n = stack.pop();
    if (!n) continue;
    if (n.data === value) return n;
    if (n.left) stack.push(n.left);
    if (n.right) stack.push(n.right);
  }
  return null;
}

function selectNode(nodeVal) {
  appState.selectedNode = nodeVal;
  appState.highlightedExampleNode = null;
  renderMainTree();
  renderNodeInspector(nodeVal);
}

function renderPointerTable() {
  const tbody = document.getElementById("pointerTableBody");
  if (!tbody) return;

  tbody.innerHTML = pointerTableData
    .map((row) => {
      const leftClass = row.leftPointer === "NULL" ? "ptr-null" : "ptr-val";
      const rightClass = row.rightPointer === "NULL" ? "ptr-null" : "ptr-val";
      const ltagBadge =
        row.ltag === 0
          ? `<span class="tag-badge tag-child">0 (child)</span>`
          : `<span class="tag-badge tag-pred">1 (thread)</span>`;
      const rtagBadge =
        row.rtag === 0
          ? `<span class="tag-badge tag-child">0 (child)</span>`
          : `<span class="tag-badge tag-succ">1 (thread)</span>`;

      const summary = `${row.leftType} &bull; ${row.rightType}`;

      return `
        <tr data-node="${row.node}" class="${row.node === appState.selectedNode ? "selected-row" : ""}">
          <td><strong>${row.node}${row.node === 40 ? " <small class=\"text-cyan\">(Root)</small>" : ""}</strong></td>
          <td><span class="${leftClass}">${row.leftPointer}</span></td>
          <td>${ltagBadge}</td>
          <td><span class="${rightClass}">${row.rightPointer}</span></td>
          <td>${rtagBadge}</td>
          <td class="muted-text">${summary}</td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("tr").forEach((tr) => {
    tr.addEventListener("click", () => {
      selectNode(Number(tr.dataset.node));
    });
  });

  // Verify exact expected table matches live output
  const expected = [
    [10, "NULL", 1, "20", 1],
    [20, "10", 0, "30", 0],
    [30, "20", 1, "40", 1],
    [40, "20", 0, "50", 0],
    [50, "40", 1, "60", 0],
    [60, "50", 1, "NULL", 1],
  ];

  const allMatch =
    pointerTableData.length === expected.length &&
    expected.every(
      (exp, idx) =>
        pointerTableData[idx].node === exp[0] &&
        pointerTableData[idx].leftPointer === exp[1] &&
        pointerTableData[idx].ltag === exp[2] &&
        pointerTableData[idx].rightPointer === exp[3] &&
        pointerTableData[idx].rtag === exp[4]
    );

  const verifyEl = document.getElementById("pointerVerificationText");
  if (verifyEl) {
    verifyEl.textContent = allMatch
      ? "Verified: All 6 nodes and 12 pointer fields match the exact doubly inorder-threaded specification (stack = 0, recursion = 0)."
      : "Warning: Pointer table mismatch detected.";
  }
}

function renderSuccessorExamples() {
  const grid = document.getElementById("successorExamplesGrid");
  if (!grid) return;

  const sampleValues = [20, 30, 40];

  grid.innerHTML = sampleValues
    .map((val) => {
      const node = findNodeByValue(threadedRoot, val);
      const succ = inorderSuccessor(node);
      const steps = [];

      if (node.rtag === 1) {
        steps.push(`Check <code>ptr->rtag</code>: value is <strong>1</strong> (thread).`);
        steps.push(`Return <code>ptr->right</code> directly without looping.`);
        steps.push(`Result: node <strong>${succ ? succ.data : "NULL"}</strong>.`);
      } else {
        steps.push(`Check <code>ptr->rtag</code>: value is <strong>0</strong> (real right child).`);
        steps.push(`Step once: <code>ptr = ptr->right</code> → node <strong>${node.right.data}</strong>.`);
        let probe = node.right;
        while (probe.ltag === 0 && probe.left !== null) {
          steps.push(`<code>${probe.data}->ltag == 0</code> → move left to <strong>${probe.left.data}</strong>.`);
          probe = probe.left;
        }
        steps.push(`Check <code>${probe.data}->ltag</code>: value is <strong>1</strong> (stop loop).`);
        steps.push(`Return node <strong>${succ.data}</strong>.`);
      }

      return `
        <article class="card example-card">
          <div>
            <div class="example-header">
              <h4>Node ${val}</h4>
              <span class="badge ${node.rtag === 1 ? "badge-cyan" : "badge-slate"}">rtag = ${node.rtag}</span>
            </div>
            <ol class="example-steps">
              ${steps.map((s) => `<li>${s}</li>`).join("")}
            </ol>
          </div>
          <div class="example-result">
            inorderSuccessor(${val}) = ${succ ? succ.data : "NULL"}
          </div>
          <button type="button" class="btn btn-secondary btn-sm highlight-example-btn" data-node="${val}">
            Inspect Node ${val} in Diagram
          </button>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll(".highlight-example-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetVal = Number(btn.dataset.node);
      appState.viewMode = "threaded";
      appState.showThreads = true;
      appState.selectedNode = targetVal;
      appState.highlightedExampleNode = targetVal;

      // Sync toolbar controls
      document.getElementById("viewThreadedBtn").classList.add("active");
      document.getElementById("viewThreadedBtn").setAttribute("aria-pressed", "true");
      document.getElementById("viewOrdinaryBtn").classList.remove("active");
      document.getElementById("viewOrdinaryBtn").setAttribute("aria-pressed", "false");
      document.getElementById("toggleThreads").checked = true;

      renderMainTree();
      renderNodeInspector(targetVal);

      document.getElementById("visualization").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function renderNullReduction() {
  const kpiGrid = document.getElementById("nullMetricsCards");
  const barChart = document.getElementById("nullBarChart");
  const slotMatrix = document.getElementById("slotMatrix");
  const heroReused = document.getElementById("heroReusedStat");

  if (heroReused) {
    heroReused.textContent = String(nullAnalysis.reusedThreads);
  }

  if (kpiGrid) {
    kpiGrid.innerHTML = `
      <div class="card kpi-card">
        <span class="kpi-number">${nullAnalysis.totalPointers}</span>
        <span class="kpi-label">Total Child Pointers</span>
        <span class="kpi-sub">2 &times; ${nullAnalysis.totalNodes} nodes</span>
      </div>
      <div class="card kpi-card">
        <span class="kpi-number text-amber">${nullAnalysis.ordinaryNulls}</span>
        <span class="kpi-label">Ordinary NULL Pointers</span>
        <span class="kpi-sub">n + 1 unused slots</span>
      </div>
      <div class="card kpi-card">
        <span class="kpi-number text-green">${nullAnalysis.reusedThreads}</span>
        <span class="kpi-label">Reused NULL Pointers</span>
        <span class="kpi-sub">Converted into threads</span>
      </div>
      <div class="card kpi-card">
        <span class="kpi-number text-cyan">${nullAnalysis.remainingNulls}</span>
        <span class="kpi-label">Remaining NULL Pointers</span>
        <span class="kpi-sub">10.left &amp; 60.right only</span>
      </div>
    `;
  }

  if (barChart) {
    const childPct = (nullAnalysis.realChildren / nullAnalysis.totalPointers) * 100;
    const ordNullPct = (nullAnalysis.ordinaryNulls / nullAnalysis.totalPointers) * 100;
    const threadPct = (nullAnalysis.reusedThreads / nullAnalysis.totalPointers) * 100;
    const remNullPct = (nullAnalysis.remainingNulls / nullAnalysis.totalPointers) * 100;

    barChart.innerHTML = `
      <div>
        <div class="bar-row-top">
          <span>Ordinary Binary Tree (${nullAnalysis.totalPointers} pointers)</span>
          <span class="text-amber">${nullAnalysis.realChildren} child &bull; ${nullAnalysis.ordinaryNulls} NULL</span>
        </div>
        <div class="bar-track" role="img" aria-label="Ordinary tree has 5 child pointers and 7 NULL pointers">
          <div class="bar-fill bg-child" style="width:${childPct.toFixed(1)}%"></div>
          <div class="bar-fill bg-null" style="width:${ordNullPct.toFixed(1)}%"></div>
        </div>
      </div>
      <div>
        <div class="bar-row-top">
          <span>Inorder Threaded Tree (${nullAnalysis.totalPointers} pointers)</span>
          <span class="text-green">${nullAnalysis.realChildren} child &bull; ${nullAnalysis.reusedThreads} threads &bull; ${nullAnalysis.remainingNulls} NULL</span>
        </div>
        <div class="bar-track" role="img" aria-label="Threaded tree has 5 child pointers, 5 reused thread pointers, and 2 NULL pointers">
          <div class="bar-fill bg-child" style="width:${childPct.toFixed(1)}%"></div>
          <div class="bar-fill bg-thread" style="width:${threadPct.toFixed(1)}%"></div>
          <div class="bar-fill bg-null" style="width:${remNullPct.toFixed(1)}%"></div>
        </div>
      </div>
    `;
  }

  if (slotMatrix) {
    slotMatrix.innerHTML = nullAnalysis.slots
      .map((slot) => {
        const cls =
          slot.kind === "child"
            ? "slot-child"
            : slot.kind === "thread"
            ? "slot-thread"
            : "slot-null";
        return `
          <div class="slot-item">
            <strong>${slot.node}.${slot.side}</strong>
            <span class="slot-status ${cls}">${slot.label}</span>
          </div>
        `;
      })
      .join("");
  }
}

// ----------------------------------------------------------------------------
// 5. Interactive Traversal Studio Controller
// ----------------------------------------------------------------------------

function renderTraversalState() {
  const svg = document.getElementById("traversalTreeSvg");
  const counterEl = document.getElementById("stepCounter");
  const seqEl = document.getElementById("traversalSequenceOutput");
  const currentEl = document.getElementById("currentNodeVal");
  const nextEl = document.getElementById("nextSuccessorVal");
  const stackEl = document.getElementById("stackUsedVal");
  const recEl = document.getElementById("recursiveCallsVal");
  const ruleEl = document.getElementById("stepRuleLabel");
  const explainEl = document.getElementById("stepExplanationText");
  const traceLog = document.getElementById("traceLog");

  const btnStart = document.getElementById("btnStart");
  const btnNext = document.getElementById("btnNext");
  const btnPrev = document.getElementById("btnPrev");
  const btnAuto = document.getElementById("btnAutoPlay");
  const btnPause = document.getElementById("btnPause");

  const idx = appState.stepIndex;
  const total = traversalSteps.length;
  const isPlaying = appState.autoPlayTimer !== null;

  // Always show exact zero overhead values
  if (stackEl) stackEl.textContent = "0";
  if (recEl) recEl.textContent = "0";

  if (idx < 0) {
    counterEl.textContent = `Ready (Step 0 / ${total})`;
    currentEl.textContent = "—";
    nextEl.textContent = "10 (start)";
    ruleEl.textContent = "Waiting to start";
    explainEl.innerHTML =
      "Starting from root <code>40</code>, follow real left child pointers (<code>ltag == 0</code>) to reach node <code>10</code>. Then repeatedly call <code>inorderSuccessor()</code> until it returns <code>NULL</code>.";
    seqEl.innerHTML = `<span class="seq-placeholder">Press "Start Traversal" to begin...</span>`;
    traceLog.innerHTML = "";

    renderTreeSvg(svg, {
      viewMode: "threaded",
      showThreads: true,
      showTags: true,
      showLabels: true,
      activeNode: null,
      visitedNodes: [],
      activeEdges: [],
      completedEdges: [],
      idPrefix: "trav",
    });

    btnStart.disabled = false;
    btnPrev.disabled = true;
    btnNext.disabled = true;
    btnAuto.disabled = isPlaying;
    btnPause.disabled = !isPlaying;
    return;
  }

  const step = traversalSteps[idx];
  const completedEdges = [];
  for (let i = 0; i < idx; i += 1) {
    completedEdges.push(...traversalSteps[i].pathToNext);
  }

  counterEl.textContent =
    idx === total - 1
      ? `Complete (Step ${step.stepNumber} / ${total})`
      : `Step ${step.stepNumber} / ${total}`;

  currentEl.textContent = String(step.node);
  nextEl.textContent = step.nextNode !== null ? String(step.nextNode) : "NULL";
  ruleEl.textContent = step.ruleLabel;
  explainEl.textContent = step.explanation;

  // Sequence bar
  seqEl.innerHTML = step.sequence
    .map((val, i) => {
      const chipCls = i === step.sequence.length - 1 ? "seq-chip current" : "seq-chip";
      const arrow = i < step.sequence.length - 1 ? `<span class="seq-arrow">→</span>` : "";
      return `<span class="${chipCls}">${val}</span>${arrow}`;
    })
    .join("");

  // Trace log
  traceLog.innerHTML = traversalSteps
    .slice(0, idx + 1)
    .map((s, i) => {
      const target = s.nextNode !== null ? s.nextNode : "NULL";
      const cls = i === idx ? "active-log" : "";
      return `<li class="${cls}">Visit ${s.node} (rtag=${s.rtag}) → next: ${target}</li>`;
    })
    .join("");
  traceLog.scrollTop = traceLog.scrollHeight;

  // Update SVG diagram with active node & animated successor edge
  renderTreeSvg(svg, {
    viewMode: "threaded",
    showThreads: true,
    showTags: true,
    showLabels: true,
    activeNode: step.node,
    visitedNodes: step.sequence,
    activeEdges: step.pathToNext,
    completedEdges,
    idPrefix: "trav",
  });

  btnStart.disabled = idx === 0 && !isPlaying;
  btnPrev.disabled = idx <= 0;
  btnNext.disabled = idx >= total - 1;
  btnAuto.disabled = isPlaying || idx >= total - 1;
  btnPause.disabled = !isPlaying;
}

function stopAutoPlay() {
  if (appState.autoPlayTimer !== null) {
    clearInterval(appState.autoPlayTimer);
    appState.autoPlayTimer = null;
  }
}

function startTraversal() {
  stopAutoPlay();
  appState.stepIndex = 0;
  renderTraversalState();
}

function nextTraversalStep() {
  if (appState.stepIndex < 0) {
    appState.stepIndex = 0;
  } else if (appState.stepIndex < traversalSteps.length - 1) {
    appState.stepIndex += 1;
  } else {
    stopAutoPlay();
  }
  renderTraversalState();
}

function prevTraversalStep() {
  stopAutoPlay();
  if (appState.stepIndex > 0) {
    appState.stepIndex -= 1;
  }
  renderTraversalState();
}

function autoPlayTraversal() {
  if (appState.autoPlayTimer !== null) return;

  if (appState.stepIndex < 0 || appState.stepIndex >= traversalSteps.length - 1) {
    appState.stepIndex = 0;
    renderTraversalState();
  }

  appState.autoPlayTimer = setInterval(() => {
    if (appState.stepIndex < traversalSteps.length - 1) {
      appState.stepIndex += 1;
      renderTraversalState();
      if (appState.stepIndex >= traversalSteps.length - 1) {
        stopAutoPlay();
        renderTraversalState();
      }
    } else {
      stopAutoPlay();
      renderTraversalState();
    }
  }, 1450);

  renderTraversalState();
}

function pauseTraversal() {
  stopAutoPlay();
  renderTraversalState();
}

function resetTraversal() {
  stopAutoPlay();
  appState.stepIndex = -1;
  renderTraversalState();
}

// ----------------------------------------------------------------------------
// 6. Event Wiring & Initialization
// ----------------------------------------------------------------------------

function bindControls() {
  // Mobile nav toggle
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    mainNav.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Active nav highlight on scroll
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".main-nav .nav-link");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // Tree view mode buttons
  const viewThreadedBtn = document.getElementById("viewThreadedBtn");
  const viewOrdinaryBtn = document.getElementById("viewOrdinaryBtn");
  const toggleThreads = document.getElementById("toggleThreads");
  const toggleTags = document.getElementById("toggleTags");
  const toggleLabels = document.getElementById("toggleLabels");

  viewThreadedBtn.addEventListener("click", () => {
    appState.viewMode = "threaded";
    viewThreadedBtn.classList.add("active");
    viewThreadedBtn.setAttribute("aria-pressed", "true");
    viewOrdinaryBtn.classList.remove("active");
    viewOrdinaryBtn.setAttribute("aria-pressed", "false");
    toggleThreads.disabled = false;
    toggleTags.disabled = false;
    renderMainTree();
    renderNodeInspector(appState.selectedNode);
  });

  viewOrdinaryBtn.addEventListener("click", () => {
    appState.viewMode = "ordinary";
    viewOrdinaryBtn.classList.add("active");
    viewOrdinaryBtn.setAttribute("aria-pressed", "true");
    viewThreadedBtn.classList.remove("active");
    viewThreadedBtn.setAttribute("aria-pressed", "false");
    toggleThreads.disabled = true;
    toggleTags.disabled = true;
    renderMainTree();
    renderNodeInspector(appState.selectedNode);
  });

  toggleThreads.addEventListener("change", (e) => {
    appState.showThreads = e.target.checked;
    renderMainTree();
  });

  toggleTags.addEventListener("change", (e) => {
    appState.showTags = e.target.checked;
    renderMainTree();
  });

  toggleLabels.addEventListener("change", (e) => {
    appState.showLabels = e.target.checked;
    renderMainTree();
  });

  // Quick node selector chips
  document.querySelectorAll("#quickNodeChips .node-chip").forEach((chip) => {
    chip.addEventListener("click", () => selectNode(Number(chip.dataset.node)));
  });

  // Copy C code button
  const copyBtn = document.getElementById("copyCodeBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const codeEl = document.getElementById("cCodeBlock");
      if (!codeEl) return;
      const text = codeEl.textContent;
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = "Copied!";
      } catch {
        // Fallback for non-HTTPS local file contexts
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        copyBtn.textContent = "Copied!";
      }
      setTimeout(() => {
        copyBtn.textContent = "Copy Code";
      }, 1800);
    });
  }

  // Traversal playback controls
  document.getElementById("btnStart").addEventListener("click", startTraversal);
  document.getElementById("btnNext").addEventListener("click", nextTraversalStep);
  document.getElementById("btnPrev").addEventListener("click", prevTraversalStep);
  document.getElementById("btnAutoPlay").addEventListener("click", autoPlayTraversal);
  document.getElementById("btnPause").addEventListener("click", pauseTraversal);
  document.getElementById("btnReset").addEventListener("click", resetTraversal);
}

function initApp() {
  renderPointerTable();
  renderMainTree();
  renderNodeInspector(appState.selectedNode);
  renderSuccessorExamples();
  renderNullReduction();
  renderTraversalState();
  bindControls();
}

document.addEventListener("DOMContentLoaded", initApp);
