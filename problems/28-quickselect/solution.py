import random


def quickselect(A, k):
    lo, hi = 0, len(A) - 1
    while True:
        p = random.randint(lo, hi)
        A[p], A[hi] = A[hi], A[p]
        # Three-way partition of A[lo..hi] around x.
        x, lt, i, gt = A[hi], lo, lo, hi
        while i <= gt:
            if A[i] < x:
                A[i], A[lt] = A[lt], A[i]
                lt += 1
                i += 1
            elif A[i] > x:
                A[i], A[gt] = A[gt], A[i]
                gt -= 1
            else:
                i += 1
        if k < lt:
            hi = lt - 1
        elif k > gt:
            lo = gt + 1
        else:
            return x
