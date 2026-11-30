import '../../models/scenario.dart';
import '../../util.dart';

/// ロールプレイの段階 / Role-play phases
enum RoleplayPhase { hearing, proposal, order, concern, result }

extension RoleplayPhaseLabel on RoleplayPhase {
  String get label => switch (this) {
        RoleplayPhase.hearing => 'ヒアリング',
        RoleplayPhase.proposal => '機種の提案',
        RoleplayPhase.order => '説明の順番',
        RoleplayPhase.concern => '不安への対応',
        RoleplayPhase.result => '結果',
      };
}

/// 配点。合計 100 点 / Points, 100 in total
abstract final class RoleplayPoints {
  static const int hearing = 40;
  static const int proposal = 25;
  static const int order = 20;
  static const int concern = 15;

  /// 説明の順番で選ぶ数 / number of talking points to pick
  static const int orderPicks = 3;
}

class RoleplayScore {
  const RoleplayScore({
    required this.hearing,
    required this.proposal,
    required this.order,
    required this.concern,
    required this.revealedNeeds,
    required this.missedNeeds,
  });

  final int hearing;
  final int proposal;
  final int order;
  final int concern;
  final List<Need> revealedNeeds;
  final List<Need> missedNeeds;

  int get total => hearing + proposal + order + concern;

  String get grade {
    if (total >= 90) return 'とても良い';
    if (total >= 75) return '良い';
    if (total >= 55) return 'もう一歩';
    return '流れを見直そう';
  }
}

/// 質問の数の上限の中で、聞き出せる重みの最大。全部の組み合わせを調べる（質問は 10 個前後なので軽い）。
/// Best achievable need weight within the question limit (exhaustive; ~10 questions).
int maxAchievableWeight(Scenario s) {
  final qs = s.questions.where((q) => q.reveals.isNotEmpty).toList();
  final weights = {for (final n in s.needs) n.id: n.weight};
  final limit = s.maxQuestions;
  var best = 0;
  final n = qs.length;
  for (var mask = 0; mask < (1 << n); mask++) {
    var count = 0;
    final got = <String>{};
    for (var i = 0; i < n; i++) {
      if (mask & (1 << i) != 0) {
        count++;
        got.addAll(qs[i].reveals);
      }
    }
    if (count > limit) continue;
    final w = got.fold<int>(0, (sum, id) => sum + (weights[id] ?? 0));
    if (w > best) best = w;
  }
  return best;
}

Set<String> revealedNeedIds(Scenario s, List<String> askedIds) {
  final ids = <String>{};
  for (final q in s.questions) {
    if (askedIds.contains(q.id)) ids.addAll(q.reveals);
  }
  return ids;
}

RoleplayScore scoreRoleplay(
  Scenario s, {
  required List<String> askedIds,
  required String? candidateId,
  required List<String> orderIds,
  required String? concernOptionId,
}) {
  // ヒアリング: 聞き出せた重み ÷ 上限の中で聞き出せる最大 / hearing
  final revealed = revealedNeedIds(s, askedIds);
  final got = s.needs.where((n) => revealed.contains(n.id)).fold<int>(0, (a, n) => a + n.weight);
  final maxW = maxAchievableWeight(s);
  final hearing = maxW == 0 ? 0 : _clampInt(((got / maxW) * RoleplayPoints.hearing).round(), 0, RoleplayPoints.hearing);

  // 提案: 本命 25、比べる候補 12、合わない 0 / proposal
  final cand = s.candidates.findOrNull((c) => c.id == candidateId);
  final proposal = switch (cand?.fit) {
    2 => RoleplayPoints.proposal,
    1 => 12,
    _ => 0,
  };

  // 説明の順番: 関係ある材料 1 つ 5 点（3 つで 15）、最初に話すべき材料を最初に選べば 5 点
  // order: 5 per relevant point, +5 when the first pick is a best-first point
  var order = 0;
  for (final id in orderIds.take(RoleplayPoints.orderPicks)) {
    final p = s.talkPoints.findOrNull((t) => t.id == id);
    if (p != null && p.relevant) order += 5;
  }
  if (orderIds.isNotEmpty) {
    final first = s.talkPoints.findOrNull((t) => t.id == orderIds.first);
    if (first != null && first.bestFirst) order += 5;
  }
  order = _clampInt(order, 0, RoleplayPoints.order);

  // 不安への対応: 2 → 15、1 → 8、0 → 0 / concern
  final opt = s.concern.options.findOrNull((o) => o.id == concernOptionId);
  final concern = switch (opt?.score) {
    2 => RoleplayPoints.concern,
    1 => 8,
    _ => 0,
  };

  return RoleplayScore(
    hearing: hearing,
    proposal: proposal,
    order: order,
    concern: concern,
    revealedNeeds: s.needs.where((n) => revealed.contains(n.id)).toList(),
    missedNeeds: s.needs.where((n) => !revealed.contains(n.id)).toList(),
  );
}

String difficultyLabel(int d) => switch (d) {
      <= 1 => 'やさしい',
      2 => 'ふつう',
      _ => 'むずかしい',
    };

int _clampInt(int v, int lo, int hi) => v < lo ? lo : (v > hi ? hi : v);
