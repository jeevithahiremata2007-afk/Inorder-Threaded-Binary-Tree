/*
 * Inorder Threaded Binary Tree for Environmental Monitoring
 * Standard: ISO C11
 *
 * Demonstrates building an environmental sensor binary tree, converting it into
 * a fully (two-way) inorder-threaded binary tree, finding inorder successors,
 * inspecting all child and thread links, and performing stackless/non-recursive
 * inorder traversal.
 */

#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct SensorData {
    char zone[32];
    double temp_c;
    double aqi;
} SensorData;

typedef struct TreeNode {
    int key;                /* Unique sensor node ID (10, 20, 30, 40, 50, 60) */
    SensorData env;         /* Environmental monitoring telemetry */
    struct TreeNode *left;  /* Left child if !lthread; inorder predecessor if lthread */
    struct TreeNode *right; /* Right child if !rthread; inorder successor if rthread */
    bool lthread;           /* true when left is a thread; false when real child */
    bool rthread;           /* true when right is a thread; false when real child */
} TreeNode;

/* Allocate and initialize an unthreaded tree node with sensor telemetry. */
static TreeNode *create_node(int key, const char *zone, double temp_c, double aqi) {
    TreeNode *node = (TreeNode *)malloc(sizeof(TreeNode));
    if (node == NULL) {
        fprintf(stderr, "Error: Memory allocation failed for sensor node %d.\n", key);
        exit(EXIT_FAILURE);
    }

    node->key = key;
    snprintf(node->env.zone, sizeof(node->env.zone), "%s", zone);
    node->env.temp_c = temp_c;
    node->env.aqi = aqi;
    node->left = NULL;
    node->right = NULL;
    node->lthread = false;
    node->rthread = false;
    return node;
}

/*
 * Build the unthreaded environmental monitoring binary tree:
 *
 *           40
 *          /  \
 *        20    60
 *       /  \   /
 *     10   30 50
 */
static TreeNode *build_environmental_tree(void) {
    TreeNode *n40 = create_node(40, "Central Weather Hub", 24.5, 42.0);
    TreeNode *n20 = create_node(20, "River Basin Station", 21.8, 31.5);
    TreeNode *n60 = create_node(60, "Industrial Perimeter", 27.4, 68.0);
    TreeNode *n10 = create_node(10, "Forest Canopy", 19.2, 18.0);
    TreeNode *n30 = create_node(30, "Wetland Marsh", 22.9, 29.0);
    TreeNode *n50 = create_node(50, "Urban Park", 25.1, 48.5);

    n40->left = n20;
    n40->right = n60;

    n20->left = n10;
    n20->right = n30;

    n60->left = n50;

    return n40;
}

/*
 * Helper that performs an inorder pass over an unthreaded binary tree and
 * converts NULL left/right pointers into predecessor/successor threads.
 */
static void thread_inorder_helper(TreeNode *curr, TreeNode **prev) {
    if (curr == NULL) {
        return;
    }

    if (!curr->lthread && curr->left != NULL) {
        thread_inorder_helper(curr->left, prev);
    }

    /* Replace NULL left pointer with a thread to the inorder predecessor. */
    if (curr->left == NULL) {
        curr->lthread = true;
        curr->left = *prev;
    }

    /* Replace previous node's NULL right pointer with a thread to curr. */
    if (*prev != NULL && (*prev)->right == NULL) {
        (*prev)->rthread = true;
        (*prev)->right = curr;
    }

    *prev = curr;

    if (!curr->rthread && curr->right != NULL) {
        thread_inorder_helper(curr->right, prev);
    }
}

/* Convert an ordinary binary tree into a fully inorder-threaded binary tree. */
static void convert_to_threaded(TreeNode *root) {
    if (root == NULL) {
        return;
    }

    TreeNode *prev = NULL;
    thread_inorder_helper(root, &prev);

    /* Mark the last inorder node's NULL right link as a boundary thread. */
    if (prev != NULL && prev->right == NULL) {
        prev->rthread = true;
    }
}

/* Return the leftmost node in a threaded subtree without recursion or stack. */
static TreeNode *leftmost_node(TreeNode *node) {
    if (node == NULL) {
        return NULL;
    }

    TreeNode *curr = node;
    while (!curr->lthread && curr->left != NULL) {
        curr = curr->left;
    }
    return curr;
}

/* Return the inorder successor of a node in a threaded binary tree. */
static TreeNode *inorder_successor(const TreeNode *node) {
    if (node == NULL) {
        return NULL;
    }

    /* Fast O(1) jump when right link is a direct thread. */
    if (node->rthread) {
        return node->right;
    }

    /* Otherwise, the successor is the leftmost node of the right subtree. */
    return leftmost_node(node->right);
}

/* Traverse inorder without recursion and without an auxiliary stack. */
static void traverse_inorder(TreeNode *root) {
    if (root == NULL) {
        printf("Tree is empty.\n");
        return;
    }

    printf("Sorted Inorder Output: ");
    TreeNode *curr = leftmost_node(root);
    bool first = true;
    while (curr != NULL) {
        if (!first) {
            printf(", ");
        }
        printf("%d", curr->key);
        first = false;
        curr = inorder_successor(curr);
    }
    printf("\n\n");

    printf("Environmental Telemetry (Inorder, Stackless & Non-Recursive):\n");
    printf("-----------------------------------------------------------------\n");
    printf("%-10s %-24s %-12s %-10s\n", "Sensor ID", "Monitoring Zone", "Temp (C)", "AQI");
    printf("-----------------------------------------------------------------\n");

    curr = leftmost_node(root);
    while (curr != NULL) {
        printf("%-10d %-24s %-12.1f %-10.1f\n",
               curr->key,
               curr->env.zone,
               curr->env.temp_c,
               curr->env.aqi);
        curr = inorder_successor(curr);
    }
    printf("-----------------------------------------------------------------\n\n");
}

/* Print all child links and thread links for every node in the tree. */
static void print_links_and_threads(TreeNode *root) {
    if (root == NULL) {
        return;
    }

    int node_count = 0;
    int child_links = 0;
    int thread_links = 0;
    int boundary_nulls = 0;

    printf("Child Links and Thread Links (All Nodes in Inorder):\n");
    printf("===========================================================================\n");
    printf("%-8s %-32s %-32s\n", "Node", "Left Link", "Right Link");
    printf("===========================================================================\n");

    TreeNode *curr = leftmost_node(root);
    while (curr != NULL) {
        char left_desc[48];
        char right_desc[48];

        node_count++;

        if (curr->lthread) {
            if (curr->left != NULL) {
                snprintf(left_desc, sizeof(left_desc), "Thread -> %d (Predecessor)", curr->left->key);
                thread_links++;
            } else {
                snprintf(left_desc, sizeof(left_desc), "Thread -> NULL (Inorder Start)");
                boundary_nulls++;
            }
        } else {
            snprintf(left_desc, sizeof(left_desc), "Child  -> %d", curr->left->key);
            child_links++;
        }

        if (curr->rthread) {
            if (curr->right != NULL) {
                snprintf(right_desc, sizeof(right_desc), "Thread -> %d (Successor)", curr->right->key);
                thread_links++;
            } else {
                snprintf(right_desc, sizeof(right_desc), "Thread -> NULL (Inorder End)");
                boundary_nulls++;
            }
        } else {
            snprintf(right_desc, sizeof(right_desc), "Child  -> %d", curr->right->key);
            child_links++;
        }

        printf("%-8d %-32s %-32s\n", curr->key, left_desc, right_desc);
        curr = inorder_successor(curr);
    }

    int total_pointer_fields = node_count * 2;
    int unthreaded_nulls = node_count + 1;
    int eliminated_nulls = unthreaded_nulls - boundary_nulls;

    printf("===========================================================================\n");
    printf("Link Summary:\n");
    printf("  Total Nodes                  : %d\n", node_count);
    printf("  Total Link Fields (2*N)      : %d\n", total_pointer_fields);
    printf("  Real Child Links             : %d\n", child_links);
    printf("  Active Thread Links          : %d\n", thread_links);
    printf("  Boundary NULL Thread Links   : %d\n", boundary_nulls);
    printf("  NULL Pointers Before Threading: %d (N + 1)\n", unthreaded_nulls);
    printf("  NULL Pointers Eliminated     : %d (reduced from %d to %d)\n\n",
           eliminated_nulls, unthreaded_nulls, boundary_nulls);
}

/* Verify and print the inorder successor of each node in the tree. */
static void print_successor_table(TreeNode *root) {
    printf("Inorder Successor Verification:\n");
    printf("-----------------------------------------\n");
    TreeNode *curr = leftmost_node(root);
    while (curr != NULL) {
        TreeNode *succ = inorder_successor(curr);
        if (succ != NULL) {
            printf("  Successor of %-2d -> %-2d (%s)\n",
                   curr->key,
                   succ->key,
                   curr->rthread ? "via right thread" : "via right subtree");
        } else {
            printf("  Successor of %-2d -> NULL (last node in inorder)\n", curr->key);
        }
        curr = succ;
    }
    printf("-----------------------------------------\n\n");
}

/* Print a concise architectural explanation of threading benefits. */
static void print_efficiency_notes(void) {
    printf("Why Inorder Threading Matters for Environmental Monitoring:\n");
    printf("  1. Fewer NULL Pointers: In an N-node binary tree, N + 1 of 2N links are NULL.\n");
    printf("     Full threading reuses N - 1 of those links as predecessor/successor threads,\n");
    printf("     leaving only 2 boundary NULLs (for 6 nodes: 7 NULLs reduced to 2).\n");
    printf("  2. Lower CPU Overhead: Traversal uses an iterative loop with O(1) extra space\n");
    printf("     instead of recursive call frames or heap/stack push-pop operations.\n");
    printf("  3. Lower Energy Consumption: Fewer memory writes, cache misses, and active CPU\n");
    printf("     cycles let battery-powered environmental sensor gateways return to sleep\n");
    printf("     sooner, extending field battery life.\n");
}

/* Safely free all nodes by following ONLY real child links (never threads). */
static void free_threaded_tree(TreeNode *root) {
    if (root == NULL) {
        return;
    }

    if (!root->lthread && root->left != NULL) {
        free_threaded_tree(root->left);
    }
    if (!root->rthread && root->right != NULL) {
        free_threaded_tree(root->right);
    }
    free(root);
}

int main(void) {
    printf("=== Inorder Threaded Binary Tree for Environmental Monitoring ===\n\n");

    /* Step 1: Build the unthreaded binary tree with root 40. */
    TreeNode *root = build_environmental_tree();

    /* Step 2: Convert it into a fully inorder-threaded binary tree. */
    convert_to_threaded(root);

    /* Step 3 & 4 & 6: Traverse without recursion or stack and print sorted output. */
    traverse_inorder(root);

    /* Step 5: Print all child links and thread links. */
    print_links_and_threads(root);

    /* Step 3 demonstration: Explicit inorder_successor() trace. */
    print_successor_table(root);

    /* Step 7: Explain NULL-pointer, CPU, and energy efficiency gains. */
    print_efficiency_notes();

    /* Clean up allocated memory safely. */
    free_threaded_tree(root);
    return EXIT_SUCCESS;
}
