def insertion_sort(A):
    for i in range(1, len(A)):
        x = A[i]
        j = i
        while j > 0 and A[j - 1] > x:
            A[j] = A[j - 1]
            j -= 1
        A[j] = x
    return A
