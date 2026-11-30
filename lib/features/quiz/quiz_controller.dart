import 'dart:math';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:freezed_annotation/freezed_annotation.dart';

import '../../data/records.dart';
import '../../models/quiz.dart';
import '../../models/record.dart';

part 'quiz_controller.freezed.dart';

enum QuizPhase { setup, playing, done }

/// 出題 1 問ぶん（選択肢は並べ替え済み）/ One prepared question with shuffled choices
class QuizItem {
  const QuizItem({required this.question, required this.choices, required this.correctIndex});

  final QuizQuestion question;
  final List<String> choices;
  final int correctIndex;
}

@freezed
abstract class QuizState with _$QuizState {
  const factory QuizState({
    @Default(QuizPhase.setup) QuizPhase phase,
    /// null はすべての分類 / null means all categories
    String? category,
    @Default(10) int count,
    @Default(<QuizItem>[]) List<QuizItem> items,
    @Default(0) int index,
    int? selected,
    @Default(0) int correct,
    @Default(<String>[]) List<String> missedIds,
  }) = _QuizState;
}

class QuizController extends Notifier<QuizState> {
  final _random = Random();

  @override
  QuizState build() => const QuizState();

  QuizItem? get current => state.phase == QuizPhase.playing && state.index < state.items.length ? state.items[state.index] : null;

  bool get answered => state.selected != null;

  void setCategory(String? id) => state = state.copyWith(category: id);

  void setCount(int n) => state = state.copyWith(count: n);

  /// 条件に合う問題の数 / number of questions matching the filter
  int available(QuizBook book) => book.questions.where((q) => state.category == null || q.category == state.category).length;

  void start(QuizBook book) {
    final pool = book.questions.where((q) => state.category == null || q.category == state.category).toList()..shuffle(_random);
    final picked = pool.take(state.count).map(_prepare).toList();
    state = state.copyWith(
      phase: QuizPhase.playing,
      items: picked,
      index: 0,
      selected: null,
      correct: 0,
      missedIds: const [],
    );
  }

  QuizItem _prepare(QuizQuestion q) {
    final order = List<int>.generate(q.choices.length, (i) => i)..shuffle(_random);
    return QuizItem(
      question: q,
      choices: [for (final i in order) q.choices[i]],
      correctIndex: order.indexOf(q.answer),
    );
  }

  void answer(int choice) {
    final item = current;
    if (item == null || answered) return;
    final ok = choice == item.correctIndex;
    state = state.copyWith(
      selected: choice,
      correct: state.correct + (ok ? 1 : 0),
      missedIds: ok ? state.missedIds : [...state.missedIds, item.question.id],
    );
  }

  Future<void> next() async {
    if (!answered) return;
    if (state.index + 1 < state.items.length) {
      state = state.copyWith(index: state.index + 1, selected: null);
      return;
    }
    state = state.copyWith(phase: QuizPhase.done);
    await ref.read(recordsProvider.notifier).addQuiz(QuizRecord(
          finishedAt: DateTime.now(),
          correct: state.correct,
          total: state.items.length,
          missedIds: state.missedIds,
        ));
  }

  /// 同じ条件でもう一度 / again with the same settings
  void retry(QuizBook book) => start(book);

  /// 間違えた問題だけをもう一度 / retry only the missed ones
  void retryMissed(QuizBook book) {
    final missed = book.questions.where((q) => state.missedIds.contains(q.id)).toList()..shuffle(_random);
    if (missed.isEmpty) return;
    state = state.copyWith(
      phase: QuizPhase.playing,
      items: missed.map(_prepare).toList(),
      index: 0,
      selected: null,
      correct: 0,
      missedIds: const [],
    );
  }

  void backToSetup() => state = state.copyWith(phase: QuizPhase.setup, items: const [], selected: null);
}

final quizProvider = NotifierProvider<QuizController, QuizState>(QuizController.new);
