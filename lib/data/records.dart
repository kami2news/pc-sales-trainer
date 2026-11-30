import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../models/record.dart';

/// main() で SharedPreferences を読み込んでから上書きする / overridden in main()
final sharedPrefsProvider = Provider<SharedPreferences>(
  (ref) => throw UnimplementedError('main() で sharedPrefsProvider を上書きしてください'),
);

/// 練習の記録（端末の中だけに保存）/ Practice records, stored on this device only
class RecordsNotifier extends Notifier<RecordBook> {
  static const _key = 'records_v1';
  static const _limit = 200;

  @override
  RecordBook build() {
    final raw = ref.watch(sharedPrefsProvider).getString(_key);
    if (raw == null) return const RecordBook();
    try {
      return RecordBook.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    } catch (_) {
      // 形式が変わって読めない記録は捨てる / drop unreadable data
      return const RecordBook();
    }
  }

  Future<void> addRoleplay(RoleplayRecord r) async {
    state = state.copyWith(roleplays: [r, ...state.roleplays].take(_limit).toList());
    await _save();
  }

  Future<void> addQuiz(QuizRecord r) async {
    state = state.copyWith(quizzes: [r, ...state.quizzes].take(_limit).toList());
    await _save();
  }

  Future<void> clear() async {
    state = const RecordBook();
    await ref.read(sharedPrefsProvider).remove(_key);
  }

  Future<void> _save() async {
    await ref.read(sharedPrefsProvider).setString(_key, jsonEncode(state.toJson()));
  }
}

final recordsProvider = NotifierProvider<RecordsNotifier, RecordBook>(RecordsNotifier.new);
