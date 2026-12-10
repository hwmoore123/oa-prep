class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))
        self.sizes = [1] * n

    def _root(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a, b):
        a, b = self._root(a), self._root(b)
        if a == b:
            return False
        if self.sizes[a] < self.sizes[b]:
            a, b = b, a
        self.parent[b] = a
        self.sizes[a] += self.sizes[b]
        return True

    def connected(self, a, b):
        return self._root(a) == self._root(b)

    def size(self, a):
        return self.sizes[self._root(a)]
