def lower_bound(A, x):
    """First index i with A[i] >= x."""
    lo, hi = 0, len(A)
    while lo < hi:
        mid = (lo + hi) // 2
        if A[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo


def binary_search(A, x):
    first = lower_bound(A, x)
    if first == len(A) or A[first] != x:
        return [-1, -1]
    return [first, lower_bound(A, x + 1) - 1]
