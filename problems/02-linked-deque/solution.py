class Node:
    def __init__(self, value):
        self.value = value
        self.prev = self.next = None


class LinkedDeque:
    def __init__(self):
        self.head = self.tail = None

    def push_front(self, x):
        node = Node(x)
        node.next = self.head
        if self.head:
            self.head.prev = node
        else:
            self.tail = node
        self.head = node

    def push_back(self, x):
        node = Node(x)
        node.prev = self.tail
        if self.tail:
            self.tail.next = node
        else:
            self.head = node
        self.tail = node

    def pop_front(self):
        node = self.head
        if node is None:
            return None
        self.head = node.next
        if self.head:
            self.head.prev = None
        else:
            self.tail = None
        return node.value

    def pop_back(self):
        node = self.tail
        if node is None:
            return None
        self.tail = node.prev
        if self.tail:
            self.tail.next = None
        else:
            self.head = None
        return node.value

    def to_list(self):
        out, node = [], self.head
        while node:
            out.append(node.value)
            node = node.next
        return out
