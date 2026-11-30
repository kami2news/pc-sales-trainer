import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../data/content_providers.dart';
import '../../km1/km1_theme.dart';
import '../../km1/km1_widgets.dart';
import '../../models/knowledge.dart';
import '../../widgets/common.dart';

class KnowledgeDetailPage extends ConsumerWidget {
  const KnowledgeDetailPage({super.key, required this.id});

  final String id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final book = ref.watch(knowledgeProvider);
    final title = switch (book) {
          AsyncData(:final value) => value.itemById(id)?.title,
          _ => null,
        } ??
        '知識';
    return Scaffold(
      appBar: km1TopBar(context, title, back: true, fallback: '/knowledge'),
      body: AsyncBody(
        value: book,
        data: (b) {
          final item = b.itemById(id);
          if (item == null) {
            return const Padding(
              padding: EdgeInsets.all(Km1Space.lg),
              child: Km1EmptyState(title: 'この知識カードは見つかりません', body: '知識の一覧から選び直します。'),
            );
          }
          return _Detail(item: item, categoryName: b.categoryName(item.category));
        },
      ),
    );
  }
}

class _Detail extends StatelessWidget {
  const _Detail({required this.item, required this.categoryName});

  final KnowledgeItem item;
  final String categoryName;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    return ContentColumn(children: [
      Align(alignment: AlignmentDirectional.centerStart, child: Km1Badge(categoryName)),
      const SizedBox(height: Km1Space.sm),
      Km1Card(
        accent: true,
        child: Text(item.summary, style: Km1Text.subtitle2.copyWith(color: c.brandInk)),
      ),
      if (item.points.isNotEmpty) ...[
        const SizedBox(height: Km1SpaceRole.layoutSectionGap),
        const SectionTitle('要点'),
        Km1Card(child: Column(children: [for (final p in item.points) BulletText(p)])),
      ],
      if (item.customerTalk.isNotEmpty) ...[
        const SizedBox(height: Km1SpaceRole.layoutSectionGap),
        const SectionTitle('お客様への言い方'),
        Km1Card(
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            for (final t in item.customerTalk) ChatBubble(text: t, fromStaff: true, speaker: '言い方の例'),
          ]),
        ),
      ],
      if (item.cautions.isNotEmpty) ...[
        const SizedBox(height: Km1SpaceRole.layoutSectionGap),
        const SectionTitle('気をつけること'),
        Container(
          padding: const EdgeInsets.all(Km1SpaceRole.containerCardPaddingRegular),
          decoration: BoxDecoration(
            color: c.warningTint,
            borderRadius: BorderRadius.circular(Km1Radius.lg),
            border: Border(left: BorderSide(color: c.warningInk, width: Km1Size.strokeAccent)),
          ),
          child: Column(children: [for (final t in item.cautions) BulletText(t)]),
        ),
      ],
      if (item.sources.isNotEmpty) ...[
        const SizedBox(height: Km1SpaceRole.layoutSectionGap),
        const SectionTitle('出典'),
        for (final s in item.sources) _SourceLine(url: s),
      ],
    ]);
  }
}

/// 出典の URL。押すとコピーする（外部ブラウザを開く依存を増やさない）
/// Source URL; tap to copy (avoids adding a URL-launcher dependency).
class _SourceLine extends StatelessWidget {
  const _SourceLine({required this.url});

  final String url;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    return InkWell(
      onTap: () async {
        await Clipboard.setData(ClipboardData(text: url));
        if (context.mounted) showReason(context, '出典の URL をコピーしました。');
      },
      child: ConstrainedBox(
        constraints: BoxConstraints(minHeight: context.km1Target),
        child: Align(
          alignment: AlignmentDirectional.centerStart,
          child: Text(url, style: Km1Text.caption1.copyWith(color: c.brandInk, decoration: TextDecoration.underline)),
        ),
      ),
    );
  }
}
