import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/knowledge.dart';
import '../models/quiz.dart';
import '../models/scenario.dart';

/// 内容は assets/content/ の JSON から読む。知識やシナリオを足すときは JSON だけ直せばよい。
/// Content lives in assets/content/*.json so it can grow without code changes.
Future<Map<String, dynamic>> _loadJson(String path) async {
  final raw = await rootBundle.loadString(path);
  return jsonDecode(raw) as Map<String, dynamic>;
}

final knowledgeProvider = FutureProvider<KnowledgeBook>((ref) async {
  return KnowledgeBook.fromJson(await _loadJson('assets/content/knowledge.json'));
});

final scenarioBookProvider = FutureProvider<ScenarioBook>((ref) async {
  return ScenarioBook.fromJson(await _loadJson('assets/content/scenarios.json'));
});

final quizBookProvider = FutureProvider<QuizBook>((ref) async {
  return QuizBook.fromJson(await _loadJson('assets/content/quiz.json'));
});
