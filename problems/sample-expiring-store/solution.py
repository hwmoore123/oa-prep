class ExpiringStore:
    def __init__(self):
        self.data = {}

    def set(self, key, value, now, ttl):
        self.data[key] = (value, now + ttl)

    def get(self, key, now):
        value, end = self.data.get(key, (-1, 0))
        return value if now < end else -1

    def count(self, now):
        return sum(now < end for _, end in self.data.values())
