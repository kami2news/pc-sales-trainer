import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:pc_sales_trainer/features/roleplay/roleplay_logic.dart';
import 'package:pc_sales_trainer/models/knowledge.dart';
import 'package:pc_sales_trainer/models/quiz.dart';
import 'package:pc_sales_trainer/models/scenario.dart';

Map<String, dynamic> _read(String path) => jsonDecode(File(path).readAsStringSync()) as Map<String, dynamic>;

void main() {
  final knowledge = KnowledgeBook.fromJson(_read('assets/content/knowledge.json'));
  final scenarios = ScenarioBook.fromJson(_read('assets/content/scenarios.json'));
  final quiz = QuizBook.fromJson(_read('assets/content/quiz.json'));

  test('クイズの正解の位置と知識カードの参照が正しい', () {
    for (final q in quiz.questions) {
      expect(q.answer, inInclusiveRange(0, q.choices.length - 1), reason: q.id);
      if (q.knowledgeId != null) expect(knowledge.itemById(q.knowledgeId!), isNotNull, reason: q.id);
    }
  });

  test('シナリオの質問が存在する要望だけを指している', () {
    for (final s in scenarios.scenarios) {
      final ids = {for (final n in s.needs) n.id};
      for (final q in s.questions) {
        for (final r in q.reveals) {
          expect(ids.contains(r), isTrue, reason: '${s.id}/${q.id}/$r');
        }
      }
    }
  });

  test('模範どおりに進めると 100 点になる', () {
    for (final s in scenarios.scenarios) {
      // 上限の中で重みが最大になる質問の組を探す / best question set within the limit
      final qs = s.questions.where((q) => q.reveals.isNotEmpty).toList();
      final target = maxAchievableWeight(s);
      List<String>? bestAsk;
      for (var mask = 0; mask < (1 << qs.length) && bestAsk == null; mask++) {
        final ask = [for (var i = 0; i < qs.length; i++) if (mask & (1 << i) != 0) qs[i].id];
        if (ask.length > s.maxQuestions) continue;
        final got = revealedNeedIds(s, ask);
        final w = s.needs.where((n) => got.contains(n.id)).fold<int>(0, (a, n) => a + n.weight);
        if (w == target) bestAsk = ask;
      }
      final first = s.talkPoints.firstWhere((t) => t.bestFirst);
      final rest = s.talkPoints.where((t) => t.relevant && t.id != first.id).take(2).map((t) => t.id);
      final score = scoreRoleplay(
        s,
        askedIds: bestAsk!,
        candidateId: s.candidates.firstWhere((c) => c.fit == 2).id,
        orderIds: [first.id, ...rest],
        concernOptionId: s.concern.options.firstWhere((o) => o.score == 2).id,
      );
      expect(score.total, 100, reason: s.id);
    }
  });
}
