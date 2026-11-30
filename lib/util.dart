/// 条件に合う最初の要素。なければ null / First element matching [test], or null
extension FindOrNull<T> on Iterable<T> {
  T? findOrNull(bool Function(T) test) {
    for (final e in this) {
      if (test(e)) return e;
    }
    return null;
  }
}
