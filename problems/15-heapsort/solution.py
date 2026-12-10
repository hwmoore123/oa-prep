def sift_down(A, i, n):
    while True:
        big = i
        for c in (2 * i + 1, 2 * i + 2):
            if c < n and A[c] > A[big]:
                big = c
        if big == i:
            return
        A[i], A[big] = A[big], A[i]
        i = big


def heapsort(A):
    n = len(A)
    for i in range(n // 2 - 1, -1, -1):
        sift_down(A, i, n)
    for end in range(n - 1, 0, -1):
        A[0], A[end] = A[end], A[0]
        sift_down(A, 0, end)
    return A
