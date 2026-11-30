import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:freezed_annotation/freezed_annotation.dart';

import '../../data/records.dart';
import '../../models/record.dart';
import '../../models/scenario.dart';
import 'roleplay_logic.dart';

part 'roleplay_controller.freezed.dart';

@freezed
abstract class RoleplayState with _$RoleplayState {
  const factory RoleplayState({
    @Default(RoleplayPhase.hearing) RoleplayPhase phase,
    @Default(<String>[]) List<String> askedIds,
    String? candidateId,
    @Default(<String>[]) List<String> orderIds,
    String? concernOptionId,
    /// 返し方の候補の並び（毎回並べ替える）/ shuffled order of reply options
    @Default(<String>[]) List<String> concernOrder,
  }) = _RoleplayState;
}

/// 1 回のロールプレイの進行 / Drives one role-play session
class RoleplayController extends Notifier<RoleplayState> {
  RoleplayController(this.scenario);

  final Scenario scenario;

  @override
  RoleplayState build() {
    final ids = [for (final o in scenario.concern.options) o.id]..shuffle();
    return RoleplayState(concernOrder: ids);
  }

  int get remainingQuestions => scenario.maxQuestions - state.askedIds.length;

  RoleplayScore get score => scoreRoleplay(
        scenario,
        askedIds: state.askedIds,
        candidateId: state.candidateId,
        orderIds: state.orderIds,
        concernOptionId: state.concernOptionId,
      );

  void ask(String questionId) {
    if (state.phase != RoleplayPhase.hearing) return;
    if (remainingQuestions <= 0 || state.askedIds.contains(questionId)) return;
    state = state.copyWith(askedIds: [...state.askedIds, questionId]);
  }

  void goTo(RoleplayPhase phase) {
    if (state.phase == RoleplayPhase.result) return;
    state = state.copyWith(phase: phase);
  }

  void selectCandidate(String id) => state = state.copyWith(candidateId: id);

  /// 選ぶと末尾に足し、もう一度押すと外す。3 つを超えては足さない。
  /// Tap to append, tap again to remove; never more than three.
  bool toggleTalkPoint(String id) {
    final list = [...state.orderIds];
    if (list.contains(id)) {
      list.remove(id);
    } else {
      if (list.length >= RoleplayPoints.orderPicks) return false;
      list.add(id);
    }
    state = state.copyWith(orderIds: list);
    return true;
  }

  void selectConcern(String id) => state = state.copyWith(concernOptionId: id);

  Future<void> finish() async {
    if (state.phase == RoleplayPhase.result) return;
    final s = score;
    state = state.copyWith(phase: RoleplayPhase.result);
    await ref.read(recordsProvider.notifier).addRoleplay(RoleplayRecord(
          scenarioId: scenario.id,
          finishedAt: DateTime.now(),
          total: s.total,
          hearing: s.hearing,
          proposal: s.proposal,
          order: s.order,
          concern: s.concern,
        ));
  }

  void restart() => ref.invalidateSelf();
}

final roleplayProvider = NotifierProvider.autoDispose.family<RoleplayController, RoleplayState, Scenario>(
  RoleplayController.new,
);
