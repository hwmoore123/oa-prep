class Node:
    def __init__(self, key):
        self.key = key
        self.left = self.right = None


class BST:
    def __init__(self):
        self.root = None

    def insert(self, key):
        self.root = self._insert(self.root, key)

    def _insert(self, node, key):
        if node is None:
            return Node(key)
        if key < node.key:
            node.left = self._insert(node.left, key)
        elif key > node.key:
            node.right = self._insert(node.right, key)
        return node

    def find(self, key):
        node = self.root
        while node and node.key != key:
            node = node.left if key < node.key else node.right
        return node is not None

    def successor(self, key):
        node, best = self.root, None
        while node:
            if node.key > key:
                best = node.key
                node = node.left
            else:
                node = node.right
        return best

    def delete(self, key):
        self.root = self._delete(self.root, key)

    def _delete(self, node, key):
        if node is None:
            return None
        if key < node.key:
            node.left = self._delete(node.left, key)
        elif key > node.key:
            node.right = self._delete(node.right, key)
        else:
            if node.left is None:
                return node.right
            if node.right is None:
                return node.left
            nxt = node.right
            while nxt.left:
                nxt = nxt.left
            node.key = nxt.key
            node.right = self._delete(node.right, nxt.key)
        return node

    def keys(self):
        def walk(node):
            return walk(node.left) + [node.key] + walk(node.right) if node else []
        return walk(self.root)
