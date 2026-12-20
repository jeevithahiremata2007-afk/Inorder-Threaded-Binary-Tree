# Inorder Threaded Binary Tree for Low-Power IoT Nodes

An interactive academic mini-project web application demonstrating how a **doubly inorder-threaded binary tree** enables inorder traversal without recursion or an auxiliary stack, reuses wasted `NULL` child pointers, and supports energy-efficient data structures suitable for low-power environmental monitoring IoT nodes.

## Academic Details

- **Subject:** Data Structures
- **Course Outcome:** CO4
- **Bloom's Taxonomy:** L4 (Analyze)
- **SDG Alignment:** SDG 7 — Affordable and Clean Energy

---

## Introduction

In an ordinary binary tree, leaf nodes and single-child nodes contain many unused `NULL` pointers. Furthermore, standard inorder traversal relies either on **recursion** (which consumes function call-stack frames) or an **explicit auxiliary stack**. On resource-constrained, battery-powered IoT devices, eliminating unnecessary stack overhead and reusing existing pointer fields can simplify traversal and reduce additional memory requirements.

An **inorder threaded binary tree** addresses both issues by replacing unused `NULL` left and right pointers with **threads** pointing directly to a node's inorder predecessor and inorder successor.

## Problem Statement

Given a 6-node binary tree representing ordered node data (`40, 20, 50, 10, 30, 60`):

1. Convert the ordinary binary tree into a **doubly inorder-threaded binary tree** and visualize its child links and thread links.
2. Implement and explain the `inorderSuccessor()` function for stack-free, recursion-free traversal.
3. Analyze **NULL pointer reduction** and discuss its potential energy-efficiency relevance for **low-power IoT devices** under **SDG 7**.

## Objectives

- **(a)** Convert the given binary tree into a doubly inorder-threaded binary tree and visually distinguish child pointers (`ltag = 0`, `rtag = 0`) from thread pointers (`ltag = 1`, `rtag = 1`).
- **(b)** Implement and clearly explain the `inorderSuccessor()` function line by line, with worked examples for nodes **20**, **30**, and **40**.
- **(c)** Demonstrate how 5 of the 7 `NULL` pointers in the ordinary tree are reused as threads and explain why reduced overhead matters for battery-powered environmental monitoring IoT nodes (without fabricating experimental energy percentages).

---

## Binary Tree Structure

```text
                 40
               /    \
             20      50
            /  \       \
           10   30      60
```

**Expected Inorder Traversal:**

```text
10 → 20 → 30 → 40 → 50 → 60
```

## Threading Concept

Each node stores:

- `data`: Node value
- `left`: Pointer to left child **or** inorder predecessor
- `right`: Pointer to right child **or** inorder successor
- `ltag`: `0` = real left child pointer, `1` = left thread (inorder predecessor)
- `rtag`: `0` = real right child pointer, `1` = right thread (inorder successor)

### Threading Rules

1. A missing left child pointer points to the node's **inorder predecessor** (`ltag = 1`).
2. A missing right child pointer points to the node's **inorder successor** (`rtag = 1`).
3. The **first node** in inorder (`10`) has no predecessor, so its left pointer remains `NULL` (`ltag = 1`).
4. The **last node** in inorder (`60`) has no successor, so its right pointer remains `NULL` (`rtag = 1`).

---

## Pointer Table

| Node | Left Pointer | `ltag` | Right Pointer | `rtag` |
| :---: | :---: | :---: | :---: | :---: |
| **10** | `NULL` | `1` | `20` | `1` |
| **20** | `10` | `0` | `30` | `0` |
| **30** | `20` | `1` | `40` | `1` |
| **40** | `20` | `0` | `50` | `0` |
| **50** | `40` | `1` | `60` | `0` |
| **60** | `50` | `1` | `NULL` | `1` |

### NULL Pointer Reduction Summary

| Metric | Value | Notes |
| :--- | :---: | :--- |
| Total nodes (`n`) | `6` | `{10, 20, 30, 40, 50, 60}` |
| Total child pointer fields (`2n`) | `12` | Each node has `left` and `right` |
| Ordinary tree `NULL` pointers (`n + 1`) | `7` | `10.L, 10.R, 30.L, 30.R, 50.L, 60.L, 60.R` |
| Reused `NULL` pointers (threads) | `5` | `10.R→20, 30.L→20, 30.R→40, 50.L→40, 60.L→50` |
| Remaining `NULL` pointers | `2` | `10.L` (no predecessor), `60.R` (no successor) |

---

## Inorder Successor Algorithm

### C Implementation

```c
typedef struct node
{
    int data;
    struct node *left;
    struct node *right;
    int ltag;
    int rtag;
} NODE;

NODE *inorderSuccessor(NODE *ptr)
{
    if (ptr->rtag == 1)
        return ptr->right;

    ptr = ptr->right;

    while (ptr->ltag == 0)
        ptr = ptr->left;

    return ptr;
}
```

### How It Works

- **If `ptr->rtag == 1`:** The right pointer is already a thread pointing directly to the inorder successor — return `ptr->right` immediately.
- **If `ptr->rtag == 0`:** The right pointer leads to a real right subtree. Step once into `ptr->right`, then walk left while `ptr->ltag == 0` to locate the leftmost node in that subtree, which is the inorder successor.

### Worked Examples

- **Node 20:** `rtag == 0` → move to `ptr->right` (`30`). Check `30->ltag` (`1`, stop). Successor = **`30`**.
- **Node 30:** `rtag == 1` → follow right thread directly. Successor = **`40`**.
- **Node 40:** `rtag == 0` → move to `ptr->right` (`50`). Check `50->ltag` (`1`, stop). Successor = **`50`**.

---

## Technologies Used

- **C (C11 / GCC on Windows)** — Standalone console implementation (`c_implementation/threaded_tree.c`) with zero recursion and zero auxiliary stack during threaded traversal
- **HTML5** — Semantic structure and accessible controls
- **CSS3** — Responsive dark-navy academic dashboard, grid/flex layouts, CSS animations
- **Vanilla JavaScript (ES6+)** — Real threaded binary tree implementation, pointer table generation, SVG rendering, and interactive step-by-step traversal engine
- **Inline SVG** — Mathematically accurate tree diagrams and custom IoT illustration (`assets/iot-node.svg`)

No backend, build tools, paid APIs, or external dependencies are required.

---

## Project Features

- **Interactive SVG Tree Visualization:** Switch between *Ordinary Binary Tree* and *Threaded Binary Tree* views; toggle thread links, `ltag`/`rtag` badges, and pointer labels; click any node to inspect its pointers.
- **Real Threaded Tree Algorithm in JS:** Implements `createNode()`, `buildTree()`, `convertToThreaded()`, `inorderSuccessor()`, `traverseInorderThreaded()`, and `generatePointerTableData()`.
- **Dynamic Thread Pointer Table:** Generated directly from the live threaded tree structure and synchronized with diagram selection.
- **C Code Walkthrough & Worked Examples:** Displays the exact C struct and `inorderSuccessor()` function with line-by-line explanations and interactive trace buttons for nodes 20, 30, and 40.
- **Interactive Traversal Studio:** Start, Next Step, Previous Step, Auto Play, Pause, and Reset controls driving the real threaded traversal with live indicators (`Auxiliary stack used: 0`, `Recursive calls used: 0`).
- **NULL Pointer Reduction Visualizer:** Dynamically computes and displays total, ordinary `NULL`, reused, and remaining `NULL` pointers along with a per-node slot map.
- **IoT Energy Efficiency & SDG 7 Sections:** Objective, non-exaggerated discussion of memory/traversal overhead for battery-powered environmental monitoring nodes and clean-energy alignment.

---

## Folder Structure

```text
Inorder_Threaded_Binary_Tree/
│
├── index.html
├── style.css
├── script.js
├── README.md
│
├── assets/
│   └── iot-node.svg
│
└── c_implementation/
    └── threaded_tree.c
```

---

## C Implementation (Compile & Run on Windows)

A standalone, well-commented C source file is provided in **`c_implementation/threaded_tree.c`**. It constructs the exact 6-node binary tree, converts it into a doubly inorder-threaded binary tree, displays the pointer table with `ltag`/`rtag` flags and threads, performs inorder traversal without recursion or an auxiliary stack, demonstrates `inorderSuccessor()` for nodes **20**, **30**, and **40**, prints the NULL pointer reduction summary, and frees allocated memory cleanly.

### Prerequisites

- **GCC** installed and available on your Windows `PATH` (e.g., MinGW-w64 / MSYS2).

### Compilation & Execution Steps

1. Open PowerShell or Command Prompt and navigate to the `c_implementation` folder:

   ```powershell
   cd c_implementation
   ```

2. Compile the program with GCC:

   ```powershell
   gcc threaded_tree.c -o threaded_tree.exe
   ```

3. Execute the compiled program:

   ```powershell
   .\threaded_tree.exe
   ```

### Expected C Console Output

```text
+------+--------------+------+---------------+------+------------------------------------------+
| Node | Left Pointer | ltag | Right Pointer | rtag | Link Meaning                             |
+------+--------------+------+---------------+------+------------------------------------------+
|   10 |         NULL |    1 |            20 |    1 | L: NULL (first)  | R: succ thread        |
|   20 |           10 |    0 |            30 |    0 | L: child         | R: child              |
|   30 |           20 |    1 |            40 |    1 | L: pred thread   | R: succ thread        |
|   40 |           20 |    0 |            50 |    0 | L: child         | R: child              |
|   50 |           40 |    1 |            60 |    0 | L: pred thread   | R: child              |
|   60 |           50 |    1 |          NULL |    1 | L: pred thread   | R: NULL (last)        |
+------+--------------+------+---------------+------+------------------------------------------+

Inorder Traversal (no recursion, no auxiliary stack):
  10 20 30 40 50 60
  Auxiliary stack used : 0
  Recursive calls used : 0

Inorder Successor Examples:
  Node 20 (rtag = 0): go to right child (30), then leftmost (ltag == 0) -> successor = 30.
  Node 30 (rtag = 1): follow right thread directly -> successor = 40.
  Node 40 (rtag = 0): go to right child (50), then leftmost (ltag == 0) -> successor = 50.

NULL Pointer Reduction Summary:
  Total nodes                  : 6
  Total child pointer fields   : 12
  Ordinary tree NULL pointers  : 7
  Reused NULL pointers (thread): 5
  Remaining NULL pointers      : 2 (10->left and 60->right)
```

---

## How to Run the Web Application

1. Open the `Inorder_Threaded_Binary_Tree` folder.
2. Double-click **`index.html`** to open it directly in any modern web browser (Chrome, Edge, Firefox, Safari).
3. *(Optional)* In VS Code, you can also use the **Live Server** extension by right-clicking `index.html` and selecting **Open with Live Server**.
4. Use the navigation bar to explore all 10 sections and interact with the tree controls and traversal player.

---

## Expected Output

- **Inorder Traversal Sequence:** `10 → 20 → 30 → 40 → 50 → 60`
- **Auxiliary stack used:** `0`
- **Recursive calls used:** `0`
- **Ordinary `NULL` pointers:** `7`
- **Remaining `NULL` pointers after threading:** `2`
- **Reused `NULL` pointers:** `5`

---

## SDG 7 Connection (Affordable and Clean Energy)

Low-power environmental monitoring IoT devices often run on small batteries or solar energy harvesters in remote areas. Designing software and data structures that reuse existing memory fields (`NULL` pointers) and avoid unnecessary recursion/stack overhead aligns with the principles of **energy-efficient computing**, helping reduce wasted compute resources and supporting sustainable, clean-energy-powered sensor deployments under **UN SDG 7**.
