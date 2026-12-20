/*
 * ============================================================================
 * Project Title : Inorder Threaded Binary Tree for Low-Power IoT Nodes
 * File          : c_implementation/threaded_tree.c
 * Subject       : Data Structures (CO4 | Bloom's Taxonomy: L4 | SDG 7)
 * Description   : Constructs a 6-node binary tree, converts it into a doubly
 *                 inorder-threaded binary tree, prints the pointer table with
 *                 ltag/rtag flags and thread links, performs inorder traversal
 *                 WITHOUT recursion and WITHOUT an auxiliary stack, traces
 *                 inorderSuccessor() for nodes 20, 30, and 40, and reports
 *                 NULL pointer reduction.
 *
 * Compile (Windows GCC):
 *     gcc threaded_tree.c -o threaded_tree.exe
 *
 * Execute (Windows PowerShell / CMD):
 *     .\threaded_tree.exe
 * ============================================================================
 */

#include <stdio.h>
#include <stdlib.h>

/*
 * Node structure for a doubly inorder-threaded binary tree.
 *
 * Tag convention:
 *   ltag = 0  ->  left  points to a real left child
 *   ltag = 1  ->  left  points to the inorder predecessor thread (or NULL)
 *
 *   rtag = 0  ->  right points to a real right child
 *   rtag = 1  ->  right points to the inorder successor thread (or NULL)
 */
typedef struct node
{
    int data;
    struct node *left;
    struct node *right;
    int ltag;
    int rtag;
} NODE;

/*
 * Allocates and initializes a new tree node on the heap.
 * By default, child pointers are NULL and tags start at 0 (real-child mode)
 * until convertToThreaded() converts missing child pointers into threads.
 */
NODE *createNode(int data)
{
    NODE *newNode = (NODE *)malloc(sizeof(NODE));
    if (newNode == NULL)
    {
        fprintf(stderr, "Error: Memory allocation failed for node %d.\n", data);
        exit(EXIT_FAILURE);
    }

    newNode->data = data;
    newNode->left = NULL;
    newNode->right = NULL;
    newNode->ltag = 0;
    newNode->rtag = 0;

    return newNode;
}

/*
 * Builds the exact 6-node ordinary binary tree required by the project:
 *
 *                  40
 *                /    \
 *              20      50
 *             /  \       \
 *            10   30      60
 */
NODE *buildTree(void)
{
    NODE *root = createNode(40);
    root->left = createNode(20);
    root->right = createNode(50);
    root->left->left = createNode(10);
    root->left->right = createNode(30);
    root->right->right = createNode(60);

    return root;
}

/*
 * Counts total nodes and NULL child pointers in the ordinary binary tree
 * before threading is applied. (Used strictly for analysis reporting.)
 */
void analyzeOrdinaryTree(NODE *root, int *nodeCount, int *nullCount)
{
    if (root == NULL)
    {
        return;
    }

    (*nodeCount)++;
    if (root->left == NULL)
    {
        (*nullCount)++;
    }
    if (root->right == NULL)
    {
        (*nullCount)++;
    }

    analyzeOrdinaryTree(root->left, nodeCount, nullCount);
    analyzeOrdinaryTree(root->right, nodeCount, nullCount);
}

/*
 * Helper used ONLY during the one-time conversion step.
 * Visits nodes of the ordinary binary tree in inorder sequence and links each
 * missing left pointer to the previously visited node (inorder predecessor)
 * and each missing right pointer of the previous node to the current node
 * (inorder successor).
 *
 * NOTE: After conversion finishes, inorder traversal (inorderSuccessor and
 * traverseInorderThreaded) uses ZERO recursion and ZERO auxiliary stack.
 */
static void threadInorderHelper(NODE *current, NODE **prev)
{
    if (current == NULL)
    {
        return;
    }

    /* 1. Process left subtree first (only real children exist yet). */
    threadInorderHelper(current->left, prev);

    /* 2. If current node has no left child, make left a predecessor thread. */
    if (current->left == NULL)
    {
        current->left = *prev;   /* NULL for the first inorder node (10). */
        current->ltag = 1;
    }
    else
    {
        current->ltag = 0;       /* Real left child link. */
    }

    /* 3. If previous node had no right child, make its right a successor thread. */
    if (*prev != NULL && (*prev)->right == NULL)
    {
        (*prev)->right = current;
        (*prev)->rtag = 1;
    }

    /* 4. Save whether current node has a real right child BEFORE advancing. */
    if (current->right != NULL)
    {
        current->rtag = 0;
    }

    /* 5. Advance previous pointer to current node. */
    *prev = current;

    /* 6. Process right subtree only if current->right is a real child. */
    if (current->right != NULL && current->rtag == 0)
    {
        threadInorderHelper(current->right, prev);
    }
}

/*
 * Converts an ordinary binary tree into a doubly inorder-threaded binary tree.
 * After linking all internal threads, marks the last inorder node's right
 * pointer as a NULL successor thread (rtag = 1).
 */
NODE *convertToThreaded(NODE *root)
{
    NODE *prev = NULL;

    if (root == NULL)
    {
        return NULL;
    }

    threadInorderHelper(root, &prev);

    /* The last node in inorder (node 60) has no successor -> right = NULL. */
    if (prev != NULL && prev->right == NULL)
    {
        prev->right = NULL;
        prev->rtag = 1;
    }

    return root;
}

/*
 * Finds the inorder successor of the given node in an inorder-threaded tree.
 * Uses NO recursion and NO auxiliary stack.
 *
 * Case 1: If rtag == 1, right is already a thread pointing directly to the
 *         inorder successor (or NULL for the final node).
 * Case 2: If rtag == 0, step once into the real right subtree, then move left
 *         while ltag == 0 to reach the leftmost node in that subtree.
 */
NODE *inorderSuccessor(NODE *ptr)
{
    if (ptr == NULL)
    {
        return NULL;
    }

    if (ptr->rtag == 1)
    {
        return ptr->right;
    }

    ptr = ptr->right;

    while (ptr != NULL && ptr->ltag == 0)
    {
        ptr = ptr->left;
    }

    return ptr;
}

/*
 * Returns the first (leftmost) node in inorder sequence by following only real
 * left child pointers (ltag == 0).
 */
NODE *leftmostNode(NODE *root)
{
    NODE *ptr = root;

    if (ptr == NULL)
    {
        return NULL;
    }

    while (ptr->ltag == 0 && ptr->left != NULL)
    {
        ptr = ptr->left;
    }

    return ptr;
}

/*
 * Traverses and prints the threaded binary tree in inorder sequence.
 * Uses NO recursion and NO auxiliary stack — only inorderSuccessor().
 */
void traverseInorderThreaded(NODE *root)
{
    NODE *ptr = leftmostNode(root);

    while (ptr != NULL)
    {
        printf("%d ", ptr->data);
        ptr = inorderSuccessor(ptr);
    }

    printf("\n");
}

/*
 * Searches for a node by value in the threaded tree without recursion or a
 * stack, by stepping through inorderSuccessor().
 */
NODE *findNode(NODE *root, int value)
{
    NODE *ptr = leftmostNode(root);

    while (ptr != NULL)
    {
        if (ptr->data == value)
        {
            return ptr;
        }
        ptr = inorderSuccessor(ptr);
    }

    return NULL;
}

/*
 * Displays the complete pointer table showing left pointer, ltag, right
 * pointer, rtag, and whether each link is a child, thread, or NULL.
 * Uses stack-free, recursion-free threaded traversal.
 */
void displayPointerTable(NODE *root, int *remainingNulls, int *reusedThreads)
{
    NODE *ptr = leftmostNode(root);
    char leftStr[12];
    char rightStr[12];
    const char *leftKind;
    const char *rightKind;

    *remainingNulls = 0;
    *reusedThreads = 0;

    printf("+------+--------------+------+---------------+------+------------------------------------------+\n");
    printf("| Node | Left Pointer | ltag | Right Pointer | rtag | Link Meaning                             |\n");
    printf("+------+--------------+------+---------------+------+------------------------------------------+\n");

    while (ptr != NULL)
    {
        if (ptr->left == NULL)
        {
            snprintf(leftStr, sizeof(leftStr), "NULL");
            leftKind = "L: NULL (first)";
            (*remainingNulls)++;
        }
        else
        {
            snprintf(leftStr, sizeof(leftStr), "%d", ptr->left->data);
            if (ptr->ltag == 0)
            {
                leftKind = "L: child";
            }
            else
            {
                leftKind = "L: pred thread";
                (*reusedThreads)++;
            }
        }

        if (ptr->right == NULL)
        {
            snprintf(rightStr, sizeof(rightStr), "NULL");
            rightKind = "R: NULL (last)";
            (*remainingNulls)++;
        }
        else
        {
            snprintf(rightStr, sizeof(rightStr), "%d", ptr->right->data);
            if (ptr->rtag == 0)
            {
                rightKind = "R: child";
            }
            else
            {
                rightKind = "R: succ thread";
                (*reusedThreads)++;
            }
        }

        printf("| %4d | %12s | %4d | %13s | %4d | %-16s | %-21s |\n",
               ptr->data,
               leftStr,
               ptr->ltag,
               rightStr,
               ptr->rtag,
               leftKind,
               rightKind);

        ptr = inorderSuccessor(ptr);
    }

    printf("+------+--------------+------+---------------+------+------------------------------------------+\n");
}

/*
 * Demonstrates how inorderSuccessor() finds the successor for a given node.
 */
void printSuccessorExample(NODE *root, int value)
{
    NODE *node = findNode(root, value);
    NODE *succ;

    if (node == NULL)
    {
        printf("  Node %d not found in tree.\n", value);
        return;
    }

    succ = inorderSuccessor(node);

    printf("  Node %d (rtag = %d): ", node->data, node->rtag);
    if (succ == NULL)
    {
        printf("successor = NULL (last node in inorder).\n");
    }
    else if (node->rtag == 1)
    {
        printf("follow right thread directly -> successor = %d.\n", succ->data);
    }
    else
    {
        printf("go to right child (%d), then leftmost (ltag == 0) -> successor = %d.\n",
               node->right->data, succ->data);
    }
}

/*
 * Frees all heap-allocated nodes without recursion or an auxiliary stack.
 * Saves the inorder successor pointer BEFORE freeing the current node.
 */
void freeThreadedTree(NODE *root)
{
    NODE *ptr = leftmostNode(root);
    NODE *next;

    while (ptr != NULL)
    {
        next = inorderSuccessor(ptr);
        free(ptr);
        ptr = next;
    }
}

int main(void)
{
    int totalNodes = 0;
    int ordinaryNulls = 0;
    int remainingNulls = 0;
    int reusedThreads = 0;
    NODE *root;

    printf("================================================================\n");
    printf("  Inorder Threaded Binary Tree for Low-Power IoT Nodes\n");
    printf("  Data Structures (CO4 | Bloom's L4 | SDG 7)\n");
    printf("================================================================\n\n");

    /* Step 1: Build the ordinary 6-node binary tree. */
    root = buildTree();

    printf("Ordinary Binary Tree Structure:\n");
    printf("                 40\n");
    printf("               /    \\\n");
    printf("             20      50\n");
    printf("            /  \\       \\\n");
    printf("           10   30      60\n\n");

    /* Analyze NULL pointers BEFORE threading. */
    analyzeOrdinaryTree(root, &totalNodes, &ordinaryNulls);

    /* Step 2: Convert to a doubly inorder-threaded binary tree. */
    root = convertToThreaded(root);

    /* Step 3: Print the pointer table with predecessor/successor threads. */
    printf("Doubly Inorder-Threaded Binary Tree Pointer Table:\n");
    printf("(tag = 0: real child pointer | tag = 1: thread / NULL link)\n\n");
    displayPointerTable(root, &remainingNulls, &reusedThreads);

    /* Step 4: Perform stack-free, recursion-free inorder traversal. */
    printf("\nInorder Traversal (no recursion, no auxiliary stack):\n");
    printf("  ");
    traverseInorderThreaded(root);
    printf("  Auxiliary stack used : 0\n");
    printf("  Recursive calls used : 0\n");

    /* Step 5: Show inorderSuccessor() examples for nodes 20, 30, and 40. */
    printf("\nInorder Successor Examples:\n");
    printSuccessorExample(root, 20);
    printSuccessorExample(root, 30);
    printSuccessorExample(root, 40);

    /* Step 6: Display NULL pointer reduction summary. */
    printf("\nNULL Pointer Reduction Summary:\n");
    printf("  Total nodes                  : %d\n", totalNodes);
    printf("  Total child pointer fields   : %d\n", totalNodes * 2);
    printf("  Ordinary tree NULL pointers  : %d\n", ordinaryNulls);
    printf("  Reused NULL pointers (thread): %d\n", reusedThreads);
    printf("  Remaining NULL pointers      : %d (10->left and 60->right)\n", remainingNulls);

    /* Step 7: Release allocated memory cleanly. */
    freeThreadedTree(root);

    return 0;
}
