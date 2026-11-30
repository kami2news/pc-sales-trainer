import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../data/content_providers.dart';
import '../../data/records.dart';
import '../../km1/km1_icons_b.dart';
import '../../km1/km1_theme.dart';
import '../../km1/km1_widgets.dart';
import '../../models/record.dart';
import '../../widgets/common.dart';
import 'roleplay_logic.dart';

class ScenarioListPage extends ConsumerWidget {
  const ScenarioListPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final book = ref.watch(scenarioBookProvider);
    final records = ref.watch(recordsProvider);
    final c = context.km1;
    return Scaffold(
      appBar: km1TopBar(context, 'ロールプレイ'),
      body: AsyncBody(
        value: book,
        data: (b) => ContentColumn(children: [
          Text(
            'お客様の話を聞き、機種を選び、説明の順番を決め、不安に答えます。'
            '質問できる回数には限りがあるので、何を聞くかが大事です。',
            style: Km1Text.body1Para.copyWith(color: c.inkSecondary),
          ),
          const SizedBox(height: Km1SpaceRole.layoutSectionGap),
          for (final s in b.scenarios) ...[
            _ScenarioCard(
              title: s.title,
              persona: s.persona,
              difficulty: s.difficulty,
              best: _bestOf(records.roleplays, s.id),
              tries: records.roleplays.where((r) => r.scenarioId == s.id).length,
              onTap: () => context.go('/roleplay/${s.id}'),
            ),
            const SizedBox(height: Km1SpaceRole.collectionItemGapRegular),
          ],
        ]),
      ),
    );
  }

  static int? _bestOf(List<RoleplayRecord> list, String id) {
    int? best;
    for (final r in list) {
      if (r.scenarioId != id) continue;
      if (best == null || r.total > best) best = r.total;
    }
    return best;
  }
}

class _ScenarioCard extends StatelessWidget {
  const _ScenarioCard({
    required this.title,
    required this.persona,
    required this.difficulty,
    required this.best,
    required this.tries,
    required this.onTap,
  });

  final String title;
  final String persona;
  final int difficulty;
  final int? best;
  final int tries;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    return Km1Card(
      onTap: onTap,
      semanticLabel: '$title、${difficultyLabel(difficulty)}、${best == null ? 'まだ練習していません' : '最高 $best 点'}',
      child: Row(children: [
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(title, style: Km1Text.body1Strong.copyWith(color: c.ink)),
            const SizedBox(height: Km1Space.xxs),
            Text(persona, style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
            const SizedBox(height: Km1Space.sm),
            Wrap(spacing: Km1Space.sm, runSpacing: Km1Space.xs, children: [
              Km1Badge(difficultyLabel(difficulty)),
              if (best == null)
                const Km1Badge('未練習')
              else
                Km1Badge('最高 $best 点・$tries 回', tone: best! >= 75 ? BadgeTone.success : BadgeTone.brand),
            ]),
          ]),
        ),
        const SizedBox(width: Km1Space.sm),
        const Km1BIcon(Km1BIconName.chevronRight, size: Km1Size.iconMd),
      ]),
    );
  }
}
