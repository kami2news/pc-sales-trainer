import 'package:freezed_annotation/freezed_annotation.dart';

part 'quiz.freezed.dart';
part 'quiz.g.dart';

/// クイズ 1 問 / One quiz question
@freezed
abstract class QuizQuestion with _$QuizQuestion {
  const factory QuizQuestion({
    required String id,
    required String category,
    required String question,
    required List<String> choices,
    /// choices の正解の位置（0 から）/ index of the correct choice
    required int answer,
    required String explanation,
    String? knowledgeId,
  }) = _QuizQuestion;

  factory QuizQuestion.fromJson(Map<String, dynamic> json) => _$QuizQuestionFromJson(json);
}

@freezed
abstract class QuizBook with _$QuizBook {
  const factory QuizBook({
    required String version,
    required List<QuizQuestion> questions,
  }) = _QuizBook;

  factory QuizBook.fromJson(Map<String, dynamic> json) => _$QuizBookFromJson(json);
}
