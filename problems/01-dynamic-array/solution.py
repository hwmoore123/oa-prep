class DynamicArray:
    def __init__(self):
        self.slots = [None]
        self.n = 0

    def _resize(self, capacity):
        new = [None] * capacity
        for i in range(self.n):
            new[i] = self.slots[i]
        self.slots = new

    def append(self, x):
        if self.n == len(self.slots):
            self._resize(2 * self.n)
        self.slots[self.n] = x
        self.n += 1

    def pop(self):
        if self.n == 0:
            return None
        self.n -= 1
        x = self.slots[self.n]
        self.slots[self.n] = None
        if 0 < self.n <= len(self.slots) // 4:
            self._resize(len(self.slots) // 2)
        return x

    def get(self, i):
        return self.slots[i]

    def set(self, i, x):
        self.slots[i] = x

    def size(self):
        return self.n
