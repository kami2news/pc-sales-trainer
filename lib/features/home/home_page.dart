import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../data/content_providers.dart';
import '../../data/records.dart';
import '../../km1/km1_icons_b.dart';
import '../../km1/km1_theme.dart';
import '../../km1/km1_widgets.dart';
import '../../models/record.dart';
import '../../models/scenario.dart';
import '../../widgets/common.dart';

class HomePage extends ConsumerWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final book = ref.watch(scenarioBookProvider);
    final records = ref.watch(recordsProvider);
    return Scaffold(
      appBar: km1TopBar(context, 'PC接客トレーナー'),
      body: AsyncBody(
        value: book,
        data: (b) => _HomeBody(book: b, records: records),
      ),
    );
  }
}

class _HomeBody extends ConsumerWidget {
  const _HomeBody({required this.book, required this.records});

  final ScenarioBook book;
  final RecordBook records;

  /// 未練習の場面を先に、全部練習済みなら最高点がいちばん低い場面をすすめる。
  /// Suggest an untried scenario first, otherwise the one with the lowest best score.
  (Scenario, String)? _next() {
    if (book.scenarios.isEmpty) return null;
    for (final s in book.scenarios) {
      if (!records.roleplays.any((r) => r.scenarioId == s.id)) {
        return (s, 'まだ練習していない場面です。');
      }
    }
    Scenario? weakest;
    var low = 101;
    for (final s in book.scenarios) {
      final best = records.roleplays.where((r) => r.scenarioId == s.id).fold<int>(0, (m, r) => r.total > m ? r.total : m);
      if (best < low) {
        low = best;
        weakest = s;
      }
    }
    return weakest == null ? null : (weakest, '最高 $low 点。いちばん伸ばせる場面です。');
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.km1;
    final next = _next();
    final rp = records.roleplays;
    final avg = rp.isEmpty ? null : (rp.map((r) => r.total).reduce((a, b) => a + b) / rp.length).round();
    final recentQuiz = records.quizzes.take(5).toList();
    final qTotal = recentQuiz.fold<int>(0, (a, r) => a + r.total);
    final qCorrect = recentQuiz.fold<int>(0, (a, r) => a + r.correct);
    final qRate = qTotal == 0 ? null : (qCorrect * 100 / qTotal).round();

    final recent = <_RecentRow>[
      for (final r in rp.take(5))
        _RecentRow(
          at: r.finishedAt,
          title: book.byId(r.scenarioId)?.title ?? r.scenarioId,
          kind: 'ロールプレイ',
          result: '${r.total} 点',
        ),
      for (final q in records.quizzes.take(5))
        _RecentRow(at: q.finishedAt, title: 'クイズ ${q.total} 問', kind: 'クイズ', result: '${q.correct} 問正解'),
    ]..sort((a, b) => b.at.compareTo(a.at));

    return ContentColumn(children: [
      if (next != null)
        Km1Card(
          accent: true,
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('次の練習', style: Km1Text.caption1.copyWith(color: c.brandInk)),
            const SizedBox(height: Km1Space.xxs),
            Text(next.$1.title, style: Km1Text.title.copyWith(color: c.brandInk)),
            const SizedBox(height: Km1Space.xs),
            Text(next.$1.persona, style: Km1Text.body1.copyWith(color: c.ink)),
            Text(next.$2, style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
            const SizedBox(height: Km1Space.md),
            FilledButton(
              onPressed: () => context.go('/roleplay/${next.$1.id}'),
              child: const Text('練習を始める'),
            ),
          ]),
        ),
      const SizedBox(height: Km1Space.md),
      Km1Card(
        child: Row(children: [
          Expanded(child: _Stat(label: 'ロールプレイ', value: '${rp.length}', unit: '回')),
          Expanded(child: _Stat(label: '平均点', value: avg == null ? '—' : '$avg', unit: avg == null ? '' : '点')),
          Expanded(child: _Stat(label: 'クイズ正答率（直近 5 回）', value: qRate == null ? '—' : '$qRate', unit: qRate == null ? '' : '%')),
        ]),
      ),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),
      const SectionTitle('接客の基本'),
      Km1Card(
        padding: EdgeInsets.zero,
        child: Column(children: [
          Km1ListItem(
            title: '接客の 6 ステップ',
            description: '説明より先に聞く。用途が分かると比べる機種が決まる',
            leading: const Km1BIcon(Km1BIconName.taskList, size: Km1Size.iconMd),
            onTap: () => context.go('/knowledge/flow-steps'),
          ),
          const Divider(),
          Km1ListItem(
            title: 'ヒアリングで聞く 7 項目',
            description: '用途・場所・今の PC・使う人・Office・予算・期限',
            leading: const Km1BIcon(Km1BIconName.chat, size: Km1Size.iconMd),
            onTap: () => context.go('/knowledge/flow-hearing'),
          ),
          const Divider(),
          Km1ListItem(
            title: '専門用語の言い換え',
            description: 'CPU・メモリ・SSD をお客様の言葉で',
            leading: const Km1BIcon(Km1BIconName.book, size: Km1Size.iconMd),
            onTap: () => context.go('/knowledge/flow-words'),
          ),
        ]),
      ),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),
      SectionTitle(
        '最近の練習',
        trailing: recent.isEmpty
            ? null
            : TextButton(onPressed: () => _confirmClear(context, ref), child: const Text('記録を削除')),
      ),
      if (recent.isEmpty)
        const Km1EmptyState(
          title: '練習の記録はまだありません',
          body: 'ロールプレイかクイズを 1 回終えると、ここに点数が並びます。',
        )
      else
        Km1Card(
          padding: EdgeInsets.zero,
          child: Column(children: [
            for (var i = 0; i < recent.length && i < 8; i++) ...[
              if (i > 0) const Divider(),
              Km1ListItem(
                title: recent[i].title,
                description: '${recent[i].kind}・${_date(recent[i].at)}',
                meta: recent[i].result,
              ),
            ],
          ]),
        ),
      const SizedBox(height: Km1SpaceRole.layoutRegionGap),
      Text('記録はこの端末の中だけに保存します。', style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
      const SizedBox(height: Km1Space.xs),
      Text('designed by KM1', style: Km1Text.caption1.copyWith(color: c.inkTertiary)),
    ]);
  }

  Future<void> _confirmClear(BuildContext context, WidgetRef ref) async {
    final c = context.km1;
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('練習の記録をすべて削除しますか？'),
        content: const Text('ロールプレイとクイズの点数が消え、元に戻せません。'),
        actions: [
          OutlinedButton(onPressed: () => Navigator.of(ctx).pop(false), child: const Text('キャンセル')),
          OutlinedButton(
            style: OutlinedButton.styleFrom(foregroundColor: c.dangerInk, side: BorderSide(color: c.dangerInk)),
            onPressed: () => Navigator.of(ctx).pop(true),
            child: const Text('削除'),
          ),
        ],
      ),
    );
    if (ok == true) await ref.read(recordsProvider.notifier).clear();
  }
}

class _RecentRow {
  const _RecentRow({required this.at, required this.title, required this.kind, required this.result});

  final DateTime at;
  final String title;
  final String kind;
  final String result;
}

class _Stat extends StatelessWidget {
  const _Stat({required this.label, required this.value, required this.unit});

  final String label;
  final String value;
  final String unit;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    return Semantics(
      label: '$label $value $unit',
      child: ExcludeSemantics(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(label, style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
          const SizedBox(height: Km1Space.xxs),
          Text.rich(TextSpan(children: [
            TextSpan(text: value, style: Km1Text.title.copyWith(color: c.ink)),
            if (unit.isNotEmpty) TextSpan(text: ' $unit', style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
          ])),
        ]),
      ),
    );
  }
}

/// 「11/30（日）」の形 / M/D（曜）
String _date(DateTime d) {
  const w = ['月', '火', '水', '木', '金', '土', '日'];
  return '${d.month}/${d.day}（${w[d.weekday - 1]}）';
}
