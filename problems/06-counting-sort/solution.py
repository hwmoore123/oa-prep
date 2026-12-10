def counting_sort(A):
    if not A:
        return []
    k = max(key for key, _ in A) + 1
    buckets = [[] for _ in range(k)]
    for item in A:
        buckets[item[0]].append(item)
    return [item for bucket in buckets for item in bucket]
