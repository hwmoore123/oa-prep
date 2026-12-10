def height(t):
    return 1 + max(height(t[1]), height(t[2])) if t else -1


def rotate_right(t):
    y, x, c = t[0], t[1], t[2]
    return [x[0], x[1], [y, x[2], c]]


def rotate_left(t):
    x, a, y = t[0], t[1], t[2]
    return [y[0], [x, a, y[1]], y[2]]


def rebalance(t):
    key, left, right = t
    skew = height(right) - height(left)
    if skew == 2:
        if height(right[1]) > height(right[2]):
            right = rotate_right(right)
        return rotate_left([key, left, right])
    if skew == -2:
        if height(left[2]) > height(left[1]):
            left = rotate_left(left)
        return rotate_right([key, left, right])
    return t
