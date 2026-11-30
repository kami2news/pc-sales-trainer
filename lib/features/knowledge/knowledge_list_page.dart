import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../data/content_providers.dart';
import '../../km1/km1_icons_b.dart';
import '../../km1/km1_theme.dart';
import '../../km1/km1_widgets.dart';
import '../../models/knowledge.dart';
import '../../widgets/common.dart';

class KnowledgeListPage extends ConsumerStatefulWidget {
  const KnowledgeListPage({super.key, this.initialCategory});

  final String? initialCategory;

  @override
  ConsumerState<KnowledgeListPage> createState() => _KnowledgeListPageState();
}

class _KnowledgeListPageState extends ConsumerState<KnowledgeListPage> {
  late String? _category = widget.initialCategory;
  String _query = '';

  bool _matches(KnowledgeItem i) {
    if (_category != null && i.category != _category) return false;
    final q = _query.trim();
    if (q.isEmpty) return true;
    bool has(String s) => s.contains(q);
    return has(i.title) ||
        has(i.summary) ||
        i.points.any(has) ||
        i.customerTalk.any(has) ||
        i.cautions.any(has);
  }

  @override
  Widget build(BuildContext context) {
    final book = ref.watch(knowledgeProvider);
    final c = context.km1;
    return Scaffold(
      appBar: km1TopBar(context, '知識'),
      body: AsyncBody(
        value: book,
        data: (b) {
          final items = b.items.where(_matches).toList();
          return ContentColumn(children: [
            Semantics(
              label: '知識カードを探す',
              child: TextField(
                decoration: const InputDecoration(
                  labelText: '探す',
                  helperText: '例：メモリ、Office、電池',
                  prefixIcon: Padding(
                    padding: EdgeInsets.symmetric(horizontal: Km1Space.md),
                    child: Km1BIcon(Km1BIconName.search, size: Km1Size.iconMd),
                  ),
                  prefixIconConstraints: BoxConstraints(minWidth: 44, minHeight: 20),
                ),
                onChanged: (v) => setState(() => _query = v),
              ),
            ),
            const SizedBox(height: Km1Space.md),
            Wrap(spacing: Km1Space.sm, runSpacing: Km1Space.xs, children: [
              Km1FilterChip(
                label: 'すべて',
                selected: _category == null,
                onSelected: (_) => setState(() => _category = null),
              ),
              for (final cat in b.categories)
                Km1FilterChip(
                  label: cat.name,
                  selected: _category == cat.id,
                  onSelected: (on) => setState(() => _category = on ? cat.id : null),
                ),
            ]),
            const SizedBox(height: Km1SpaceRole.layoutSectionGap),
            if (items.isEmpty)
              Km1EmptyState(
                title: '「${_query.trim()}」に合う知識カードはありません',
                body: '言葉を短くするか、分類を「すべて」にして探します。',
              )
            else
              for (final cat in b.categories)
                if (items.any((i) => i.category == cat.id)) ...[
                  _CategoryBlock(
                    name: cat.name,
                    description: cat.description,
                    items: items.where((i) => i.category == cat.id).toList(),
                  ),
                  const SizedBox(height: Km1SpaceRole.layoutSectionGap),
                ],
            Text('内容の基準日：${b.version}', style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
          ]);
        },
      ),
    );
  }
}

class _CategoryBlock extends StatelessWidget {
  const _CategoryBlock({required this.name, required this.description, required this.items});

  final String name;
  final String description;
  final List<KnowledgeItem> items;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      SectionTitle(name, trailing: Text('${items.length} 枚', style: Km1Text.caption1.copyWith(color: c.inkSecondary))),
      Text(description, style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
      const SizedBox(height: Km1Space.sm),
      Km1Card(
        padding: EdgeInsets.zero,
        child: ClipRRect(
          borderRadius: BorderRadius.circular(Km1Radius.lg),
          child: Column(children: [
            for (var i = 0; i < items.length; i++) ...[
              if (i > 0) const Divider(),
              Km1ListItem(
                title: items[i].title,
                description: items[i].summary,
                trailing: const Padding(
                  padding: EdgeInsets.only(right: Km1Space.md),
                  child: Km1BIcon(Km1BIconName.chevronRight, size: Km1Size.iconMd),
                ),
                onTap: () => context.go('/knowledge/${items[i].id}'),
              ),
            ],
          ]),
        ),
      ),
    ]);
  }
}
