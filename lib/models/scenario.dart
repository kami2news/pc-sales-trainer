import 'package:freezed_annotation/freezed_annotation.dart';

part 'scenario.freezed.dart';
part 'scenario.g.dart';

/// お客様が持っている要望（ヒアリングで聞き出すもの）/ A need to draw out
@freezed
abstract class Need with _$Need {
  const factory Need({
    required String id,
    required String label,
    @Default(1) int weight,
  }) = _Need;

  factory Need.fromJson(Map<String, dynamic> json) => _$NeedFromJson(json);
}

enum QuestionQuality { key, good, weak }

/// 店員の質問と、お客様の答え / Staff question and the customer's answer
@freezed
abstract class HearingQuestion with _$HearingQuestion {
  const factory HearingQuestion({
    required String id,
    required String text,
    required String answer,
    @Default(<String>[]) List<String> reveals,
    required QuestionQuality quality,
    required String feedback,
  }) = _HearingQuestion;

  factory HearingQuestion.fromJson(Map<String, dynamic> json) => _$HearingQuestionFromJson(json);
}

/// 提案する機種の候補（練習用の架空の機種）/ Fictional candidate model
@freezed
abstract class Candidate with _$Candidate {
  const factory Candidate({
    required String id,
    required String name,
    @Default(<String>[]) List<String> specs,
    required String price,
    /// 2 = 本命、1 = 比べる候補、0 = 合わない / 2 best, 1 acceptable, 0 poor
    required int fit,
    required String feedback,
  }) = _Candidate;

  factory Candidate.fromJson(Map<String, dynamic> json) => _$CandidateFromJson(json);
}

/// 説明の材料 / A talking point
@freezed
abstract class TalkPoint with _$TalkPoint {
  const factory TalkPoint({
    required String id,
    required String text,
    @Default(false) bool relevant,
    @Default(false) bool bestFirst,
  }) = _TalkPoint;

  factory TalkPoint.fromJson(Map<String, dynamic> json) => _$TalkPointFromJson(json);
}

@freezed
abstract class ConcernOption with _$ConcernOption {
  const factory ConcernOption({
    required String id,
    required String text,
    /// 0〜2
    required int score,
    required String feedback,
  }) = _ConcernOption;

  factory ConcernOption.fromJson(Map<String, dynamic> json) => _$ConcernOptionFromJson(json);
}

/// お客様の不安と、返し方の候補 / Customer concern and reply options
@freezed
abstract class Concern with _$Concern {
  const factory Concern({
    required String line,
    required List<ConcernOption> options,
  }) = _Concern;

  factory Concern.fromJson(Map<String, dynamic> json) => _$ConcernFromJson(json);
}

/// ロールプレイの 1 場面 / One role-play scenario
@freezed
abstract class Scenario with _$Scenario {
  const factory Scenario({
    required String id,
    required String title,
    required String persona,
    required String situation,
    @Default(1) int difficulty,
    required String opening,
    @Default(6) int maxQuestions,
    required List<Need> needs,
    required List<HearingQuestion> questions,
    required List<Candidate> candidates,
    required List<TalkPoint> talkPoints,
    required Concern concern,
    @Default(<String>[]) List<String> modelFlow,
  }) = _Scenario;

  factory Scenario.fromJson(Map<String, dynamic> json) => _$ScenarioFromJson(json);
}

@freezed
abstract class ScenarioBook with _$ScenarioBook {
  const ScenarioBook._();

  const factory ScenarioBook({
    required String version,
    @Default('') String note,
    required List<Scenario> scenarios,
  }) = _ScenarioBook;

  factory ScenarioBook.fromJson(Map<String, dynamic> json) => _$ScenarioBookFromJson(json);

  Scenario? byId(String id) {
    for (final s in scenarios) {
      if (s.id == id) return s;
    }
    return null;
  }
}
