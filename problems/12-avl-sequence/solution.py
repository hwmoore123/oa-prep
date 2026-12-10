class Node:
    def __init__(self, key):
        self.key = key
        self.left = self.right = None
        self.height = 0
        self.size = 1


def height(node):
    return node.height if node else -1


def size(node):
    return node.size if node else 0


def update(node):
    node.height = 1 + max(height(node.left), height(node.right))
    node.size = 1 + size(node.left) + size(node.right)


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


def insert_at(node, i, x):
    if node is None:
        return Node(x)
    left = size(node.left)
    if i <= left:
        node.left = insert_at(node.left, i, x)
    else:
        node.right = insert_at(node.right, i - left - 1, x)
    return rebalance(node)


def get_at(node, i):
    left = size(node.left)
    if i < left:
        return get_at(node.left, i)
    if i > left:
        return get_at(node.right, i - left - 1)
    return node.key


def delete_at(node, i):
    left = size(node.left)
    if i < left:
        node.left = delete_at(node.left, i)
    elif i > left:
        node.right = delete_at(node.right, i - left - 1)
    else:
        if node.left is None:
            return node.right
        if node.right is None:
            return node.left
        node.key = get_at(node.right, 0)
        node.right = delete_at(node.right, 0)
    return rebalance(node)


class SequenceAVL:
    def __init__(self):
        self.root = None

    def insert_at(self, i, x):
        self.root = insert_at(self.root, i, x)

    def get_at(self, i):
        return get_at(self.root, i)

    def delete_at(self, i):
        self.root = delete_at(self.root, i)

    def to_list(self):
        return in_order(self.root)

    def height(self):
        return height(self.root)
