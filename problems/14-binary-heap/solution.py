class MaxHeap:
    def __init__(self, items):
        self.A = items
        for i in range(len(items) // 2 - 1, -1, -1):
            self._sift_down(i)

    def _swap(self, i, j):
        self.A[i], self.A[j] = self.A[j], self.A[i]

    def _sift_up(self, i):
        while i > 0 and self.A[i] > self.A[(i - 1) // 2]:
            self._swap(i, (i - 1) // 2)
            i = (i - 1) // 2

    def _sift_down(self, i):
        while True:
            big = i
            for c in (2 * i + 1, 2 * i + 2):
                if c < len(self.A) and self.A[c] > self.A[big]:
                    big = c
            if big == i:
                return
            self._swap(i, big)
            i = big

    def insert(self, x):
        self.A.append(x)
        self._sift_up(len(self.A) - 1)

    def find_max(self):
        return self.A[0] if self.A else None

    def delete_max(self):
        if not self.A:
            return None
        self._swap(0, -1)
        x = self.A.pop()
        self._sift_down(0)
        return x
