# Inorder Threaded Binary Tree for Environmental Monitoring

A clean, ISO C11 implementation of a **fully (two-way) inorder-threaded binary tree** modeled for environmental sensor telemetry. The program constructs a 6-node binary tree of sensor stations, converts its unused `NULL` pointers into inorder predecessor and successor threads, inspects every child and thread link, and traverses the sensors in sorted order **without recursion and without an auxiliary stack**.

---

## 1. Tree Structure

The environmental monitoring network uses the following binary tree rooted at sensor node `40`:

```text
          40 (Central Weather Hub)
         /  \
       20    60 (Industrial Perimeter)
      /  \   /
    10   30 50
```

- **40** has left child **20** and right child **60**
- **20** has left child **10** and right child **30**
- **60** has left child **50** (and no right child)

### Threading Map (Fully Inorder-Threaded)

Inorder sequence: **`10, 20, 30, 40, 50, 60`**

| Node | Zone | Left Link (`lthread`) | Right Link (`rthread`) |
| --- | --- | --- | --- |
| **10** | Forest Canopy | `Thread -> NULL` (Inorder Start, `true`) | `Thread -> 20` (Successor, `true`) |
| **20** | River Basin Station | `Child -> 10` (`false`) | `Child -> 30` (`false`) |
| **30** | Wetland Marsh | `Thread -> 20` (Predecessor, `true`) | `Thread -> 40` (Successor, `true`) |
| **40** | Central Weather Hub | `Child -> 20` (`false`) | `Child -> 60` (`false`) |
| **50** | Urban Park | `Thread -> 40` (Predecessor, `true`) | `Thread -> 60` (Successor, `true`) |
| **60** | Industrial Perimeter | `Child -> 50` (`false`) | `Thread -> NULL` (Inorder End, `true`) |

---

## 2. How Threading Reduces `NULL` Pointers, CPU Overhead, and Energy Consumption

### A. Reduction of Wasted `NULL` Pointers
- Any binary tree with $N$ nodes contains $2N$ pointer fields.
- Exactly $N - 1$ pointers store real parent-to-child links, which leaves **$N + 1$ `NULL` pointers** (more than half of all pointer fields).
- In a **fully inorder-threaded binary tree**, $N - 1$ of those `NULL` pointers are repurposed to store direct inorder **predecessor** (`left` when `lthread == true`) and **successor** (`right` when `rthread == true`) links.
- For this **6-node** tree ($2N = 12$ link fields):
  - **Before threading:** 5 child links and **7 `NULL` pointers**.
  - **After threading:** 5 child links, **5 active thread links**, and only **2 boundary `NULL` links** (`10->left` and `60->right`), eliminating **5 of 7 `NULL` pointers (71.4%)**.

### B. Reduction of CPU Overhead
- **No Call-Stack Management:** Recursive inorder traversal allocates and tears down a stack frame per node, executing function call prologues/epilogues and saving return addresses and registers.
- **No Auxiliary Stack:** Standard iterative traversal still requires maintaining an explicit array/linked stack of size $O(h)$ (up to $O(N)$ in skewed trees).
- **Direct $O(1)$ Successor Jumps:** When `node->rthread` is `true`, `inorder_successor()` follows `node->right` in a single pointer dereference with **$O(1)$ auxiliary space**.

### C. Lower Energy Consumption in Environmental Monitoring
- Remote environmental stations, IoT telemetry concentrators, and edge gateways often operate on batteries or solar harvesters.
- Eliminating recursion and explicit stacks avoids dynamic stack allocations, reduces RAM read/write traffic, and reduces cache misses and executed CPU instructions per sweep.
- Completing sensor aggregation in fewer active CPU cycles lets the microcontroller transition back to deep-sleep mode sooner, directly lowering energy per reading and extending battery life.

---

## 3. Project Files

- `threaded_tree.c` — Complete C11 source code implementing tree creation, full inorder threading, `inorder_successor()`, stackless/non-recursive traversal, link inspection, and safe memory cleanup.
- `README.md` — Project architecture, efficiency analysis, build/run instructions on Windows, and GitHub setup guide.
- `ANTIGRAVITY_PROMPT.txt` — Original project specification and prompt.

---

## 4. Compile and Run on Windows

Using GCC (`MinGW-w64` / `MSYS2` / `WinLibs`):

```powershell
gcc -std=c11 -Wall -Wextra -Wpedantic -Werror threaded_tree.c -o threaded_tree.exe
.\threaded_tree.exe
```

Using Clang on Windows:

```powershell
clang -std=c11 -Wall -Wextra -Wpedantic -Werror threaded_tree.c -o threaded_tree.exe
.\threaded_tree.exe
```

Using MSVC (`Developer PowerShell for VS`):

```powershell
cl /std:c11 /W4 threaded_tree.c /Fe:threaded_tree.exe
.\threaded_tree.exe
```

---

## 5. Connect and Push to GitHub

Run these commands inside `threaded_binary_tree_project`:

1. **Initialize Git** (creates `.git/` and sets default branch to `main`):
   ```powershell
   git init -b main
   ```
2. **Stage the project files** (add only the source/docs, not compiled `.exe` binaries):
   ```powershell
   git add threaded_tree.c README.md ANTIGRAVITY_PROMPT.txt
   ```
3. **Commit the snapshot**:
   ```powershell
   git commit -m "Initial commit: Inorder Threaded Binary Tree for Environmental Monitoring"
   ```
4. **Connect your GitHub repository and push**:
   ```powershell
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```
