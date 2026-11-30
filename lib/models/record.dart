import 'package:freezed_annotation/freezed_annotation.dart';

part 'record.freezed.dart';
part 'record.g.dart';

/// ロールプレイ 1 回の記録 / One role-play result
@freezed
abstract class RoleplayRecord with _$RoleplayRecord {
  const factory RoleplayRecord({
    required String scenarioId,
    required DateTime finishedAt,
    required int total,
    required int hearing,
    required int proposal,
    required int order,
    required int concern,
  }) = _RoleplayRecord;

  factory RoleplayRecord.fromJson(Map<String, dynamic> json) => _$RoleplayRecordFromJson(json);
}

/// クイズ 1 回の記録 / One quiz result
@freezed
abstract class QuizRecord with _$QuizRecord {
  const factory QuizRecord({
    required DateTime finishedAt,
    required int correct,
    required int total,
    @Default(<String>[]) List<String> missedIds,
  }) = _QuizRecord;

  factory QuizRecord.fromJson(Map<String, dynamic> json) => _$QuizRecordFromJson(json);
}

/// 端末に保存する記録の全体 / All records kept on the device
@freezed
abstract class RecordBook with _$RecordBook {
  const factory RecordBook({
    @Default(<RoleplayRecord>[]) List<RoleplayRecord> roleplays,
    @Default(<QuizRecord>[]) List<QuizRecord> quizzes,
  }) = _RecordBook;

  factory RecordBook.fromJson(Map<String, dynamic> json) => _$RecordBookFromJson(json);
}
