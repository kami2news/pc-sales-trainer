import 'package:freezed_annotation/freezed_annotation.dart';

part 'knowledge.freezed.dart';
part 'knowledge.g.dart';

/// 知識カードの分類 / Knowledge category
@freezed
abstract class KnowledgeCategory with _$KnowledgeCategory {
  const factory KnowledgeCategory({
    required String id,
    required String name,
    required String description,
  }) = _KnowledgeCategory;

  factory KnowledgeCategory.fromJson(Map<String, dynamic> json) => _$KnowledgeCategoryFromJson(json);
}

/// 知識カード 1 枚 / One knowledge card
@freezed
abstract class KnowledgeItem with _$KnowledgeItem {
  const factory KnowledgeItem({
    required String id,
    required String category,
    required String title,
    required String summary,
    @Default(<String>[]) List<String> points,
    @Default(<String>[]) List<String> customerTalk,
    @Default(<String>[]) List<String> cautions,
    @Default(<String>[]) List<String> sources,
  }) = _KnowledgeItem;

  factory KnowledgeItem.fromJson(Map<String, dynamic> json) => _$KnowledgeItemFromJson(json);
}

/// knowledge.json 全体 / The whole knowledge.json
@freezed
abstract class KnowledgeBook with _$KnowledgeBook {
  const KnowledgeBook._();

  const factory KnowledgeBook({
    required String version,
    required List<KnowledgeCategory> categories,
    required List<KnowledgeItem> items,
  }) = _KnowledgeBook;

  factory KnowledgeBook.fromJson(Map<String, dynamic> json) => _$KnowledgeBookFromJson(json);

  KnowledgeItem? itemById(String id) {
    for (final i in items) {
      if (i.id == id) return i;
    }
    return null;
  }

  String categoryName(String id) {
    for (final c in categories) {
      if (c.id == id) return c.name;
    }
    return id;
  }
}
