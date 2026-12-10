class Node:
    def __init__(self, key):
        self.key = key
        self.left = self.right = None
        self.height = 0


def height(node):
    return node.height if node else -1


def update(node):
    node.height = 1 + max(height(node.left), height(node.right))


def rotate_right(y):
    x = y.left
    y.left, x.right = x.right, y
    update(y)
    update(x)
    return x


def rotate_left(x):
    y = x.right
    x.right, y.left = y.left, x
    update(x)
    update(y)
    return y


def rebalance(node):
    update(node)
    skew = height(node.right) - height(node.left)
    if skew == 2:
        if height(node.right.left) > height(node.right.right):
            node.right = rotate_right(node.right)
        return rotate_left(node)
    if skew == -2:
        if height(node.left.right) > height(node.left.left):
            node.left = rotate_left(node.left)
        return rotate_right(node)
    return node


def in_order(node):
    return in_order(node.left) + [node.key] + in_order(node.right) if node else []


def insert(node, key):
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = insert(node.left, key)
    elif key > node.key:
        node.right = insert(node.right, key)
    return rebalance(node)


def delete(node, key):
    if node is None:
        return None
    if key < node.key:
        node.left = delete(node.left, key)
    elif key > node.key:
        node.right = delete(node.right, key)
    else:
        if node.left is None:
            return node.right
        if node.right is None:
            return node.left
        nxt = node.right
        while nxt.left:
            nxt = nxt.left
        node.key = nxt.key
        node.right = delete(node.right, nxt.key)
    return rebalance(node)


class AVLSet:
    def __init__(self):
        self.root = None

    def insert(self, key):
        self.root = insert(self.root, key)

    def delete(self, key):
        self.root = delete(self.root, key)

    def find(self, key):
        node = self.root
        while node and node.key != key:
            node = node.left if key < node.key else node.right
        return node is not None

    def keys(self):
        return in_order(self.root)

    def height(self):
        return height(self.root)
