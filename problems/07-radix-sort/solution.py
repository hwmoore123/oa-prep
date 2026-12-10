def radix_sort(A):
    if not A:
        return []
    base, power, biggest = 10, 1, max(A)
    while power <= biggest:
        buckets = [[] for _ in range(base)]
        for x in A:
            buckets[x // power % base].append(x)
        A = [x for bucket in buckets for x in bucket]
        power *= base
    return A
