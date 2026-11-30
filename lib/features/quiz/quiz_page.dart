import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../data/content_providers.dart';
import '../../km1/km1_icons_b.dart';
import '../../km1/km1_theme.dart';
import '../../km1/km1_widgets.dart';
import '../../models/knowledge.dart';
import '../../models/quiz.dart';
import '../../widgets/common.dart';
import 'quiz_controller.dart';

class QuizPage extends ConsumerWidget {
  const QuizPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final quizBook = ref.watch(quizBookProvider);
    final knowledge = ref.watch(knowledgeProvider);
    final st = ref.watch(quizProvider);
    final ctl = ref.read(quizProvider.notifier);
    return Scaffold(
      appBar: km1TopBar(context, 'クイズ'),
      body: AsyncBody(
        value: quizBook,
        data: (book) => AsyncBody(
          value: knowledge,
          data: (kb) => switch (st.phase) {
            QuizPhase.setup => _SetupView(book: book, kb: kb, st: st, ctl: ctl),
            QuizPhase.playing => _PlayView(kb: kb, st: st, ctl: ctl),
            QuizPhase.done => _DoneView(book: book, kb: kb, st: st),
          },
        ),
      ),
      bottomNavigationBar: switch (quizBook) {
        AsyncData(:final value) => _QuizActions(book: value, st: st, ctl: ctl),
        _ => null,
      },
    );
  }
}

class _QuizActions extends StatelessWidget {
  const _QuizActions({required this.book, required this.st, required this.ctl});

  final QuizBook book;
  final QuizState st;
  final QuizController ctl;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final List<Widget> buttons = switch (st.phase) {
      QuizPhase.setup => [
          const Spacer(),
          FilledButton(
            onPressed: () {
              if (ctl.available(book) == 0) {
                showReason(context, 'この分類の問題はまだありません。分類を「すべて」にします。');
                return;
              }
              ctl.start(book);
            },
            child: const Text('クイズを始める'),
          ),
        ],
      QuizPhase.playing => [
          OutlinedButton(onPressed: ctl.backToSetup, child: const Text('設定に戻る')),
          const Spacer(),
          FilledButton(
            onPressed: () {
              if (!ctl.answered) {
                showReason(context, '答えを 1 つ選ぶと、次に進めます。');
                return;
              }
              ctl.next();
            },
            child: Text(st.index + 1 < st.items.length ? '次の問題へ' : '結果を見る'),
          ),
        ],
      QuizPhase.done => [
          OutlinedButton(onPressed: ctl.backToSetup, child: const Text('設定を変える')),
          const Spacer(),
          if (st.missedIds.isNotEmpty) ...[
            OutlinedButton(onPressed: () => ctl.retryMissed(book), child: const Text('間違えた問題だけ解く')),
            const SizedBox(width: Km1Space.sm),
          ],
          FilledButton(onPressed: () => ctl.retry(book), child: const Text('もう一度解く')),
        ],
    };
    return Container(
      decoration: BoxDecoration(color: c.surface, border: Border(top: BorderSide(color: c.strokeSubtle))),
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: Km1Space.lg, vertical: Km1Space.md),
          child: Row(children: buttons),
        ),
      ),
    );
  }
}

class _SetupView extends StatelessWidget {
  const _SetupView({required this.book, required this.kb, required this.st, required this.ctl});

  final QuizBook book;
  final KnowledgeBook kb;
  final QuizState st;
  final QuizController ctl;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    int countOf(String? cat) => book.questions.where((q) => cat == null || q.category == cat).length;
    return ContentColumn(children: [
      Text('接客で使う知識を、4 択で確かめます。間違えた問題は、知識カードで読み直せます。',
          style: Km1Text.body1Para.copyWith(color: c.inkSecondary)),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),
      const SectionTitle('分類'),
      Wrap(spacing: Km1Space.sm, runSpacing: Km1Space.xs, children: [
        Km1FilterChip(
          label: 'すべて（${countOf(null)} 問）',
          selected: st.category == null,
          onSelected: (_) => ctl.setCategory(null),
        ),
        for (final cat in kb.categories)
          if (countOf(cat.id) > 0)
            Km1FilterChip(
              label: '${cat.name}（${countOf(cat.id)} 問）',
              selected: st.category == cat.id,
              onSelected: (on) => ctl.setCategory(on ? cat.id : null),
            ),
      ]),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),
      const SectionTitle('問題の数'),
      Wrap(spacing: Km1Space.sm, runSpacing: Km1Space.xs, children: [
        for (final n in const [5, 10, 20])
          Km1FilterChip(label: '$n 問', selected: st.count == n, onSelected: (_) => ctl.setCount(n)),
      ]),
      const SizedBox(height: Km1Space.sm),
      Text('分類の問題が足りないときは、ある分だけ出します。', style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
    ]);
  }
}

class _PlayView extends StatelessWidget {
  const _PlayView({required this.kb, required this.st, required this.ctl});

  final KnowledgeBook kb;
  final QuizState st;
  final QuizController ctl;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final item = st.items[st.index];
    final answered = st.selected != null;
    final ok = st.selected == item.correctIndex;
    final card = item.question.knowledgeId == null ? null : kb.itemById(item.question.knowledgeId!);
    return ContentColumn(children: [
      Row(children: [
        Text('${st.index + 1} / ${st.items.length} 問', style: Km1Text.body1Strong.copyWith(color: c.ink)),
        const SizedBox(width: Km1Space.sm),
        Km1Badge(kb.categoryName(item.question.category)),
        const Spacer(),
        Text('正解 ${st.correct} 問', style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
      ]),
      const SizedBox(height: Km1Space.sm),
      ExcludeSemantics(
        child: ClipRRect(
          borderRadius: BorderRadius.circular(Km1Radius.circular),
          child: LinearProgressIndicator(
            value: (st.index + (answered ? 1 : 0)) / st.items.length,
            minHeight: 4,
            backgroundColor: c.surfaceMuted,
            color: c.brand,
          ),
        ),
      ),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),
      Semantics(
        header: true,
        child: Text(item.question.question, style: Km1Text.subtitle1.copyWith(color: c.ink)),
      ),
      const SizedBox(height: Km1Space.lg),
      for (var i = 0; i < item.choices.length; i++) ...[
        _ChoiceCard(
          text: item.choices[i],
          state: !answered
              ? _ChoiceState.open
              : i == item.correctIndex
                  ? _ChoiceState.correct
                  : i == st.selected
                      ? _ChoiceState.wrong
                      : _ChoiceState.other,
          onTap: answered ? null : () => ctl.answer(i),
        ),
        const SizedBox(height: Km1SpaceRole.collectionItemGapRegular),
      ],
      if (answered) ...[
        const SizedBox(height: Km1Space.md),
        Container(
          padding: const EdgeInsets.all(Km1SpaceRole.containerCardPaddingRegular),
          decoration: BoxDecoration(
            color: ok ? c.successTint : c.warningTint,
            borderRadius: BorderRadius.circular(Km1Radius.lg),
            border: Border(left: BorderSide(color: ok ? c.successInk : c.warningInk, width: Km1Size.strokeAccent)),
          ),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              Km1BIcon(ok ? Km1BIconName.statusSuccess : Km1BIconName.statusWarning,
                  size: Km1Size.iconMd, color: ok ? c.successInk : c.warningInk),
              const SizedBox(width: Km1Space.sm),
              Text(ok ? '正解です' : '正解は「${item.choices[item.correctIndex]}」です',
                  style: Km1Text.body1Strong.copyWith(color: ok ? c.successInk : c.warningInk)),
            ]),
            const SizedBox(height: Km1Space.sm),
            Text(item.question.explanation, style: Km1Text.body1Para.copyWith(color: c.ink)),
            if (card != null) ...[
              const SizedBox(height: Km1Space.sm),
              TextButton(
                onPressed: () => context.go('/knowledge/${card.id}'),
                child: Text('知識カード「${card.title}」を読む'),
              ),
            ],
          ]),
        ),
      ],
    ]);
  }
}

enum _ChoiceState { open, correct, wrong, other }

class _ChoiceCard extends StatelessWidget {
  const _ChoiceCard({required this.text, required this.state, this.onTap});

  final String text;
  final _ChoiceState state;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final (Color? bg, Color? edge, String? label, BadgeTone tone) = switch (state) {
      _ChoiceState.correct => (c.successTint, c.successInk, '正解', BadgeTone.success),
      _ChoiceState.wrong => (c.dangerTint, c.dangerInk, 'あなたの答え', BadgeTone.danger),
      _ => (null, null, null, BadgeTone.neutral),
    };
    final radius = BorderRadius.circular(Km1Radius.lg);
    return Semantics(
      button: onTap != null,
      label: label == null ? text : '$text（$label）',
      child: ExcludeSemantics(
        child: Material(
          color: bg ?? c.surface,
          shape: RoundedRectangleBorder(
            borderRadius: radius,
            side: BorderSide(color: edge ?? c.stroke, width: edge == null ? Km1Size.strokeThin : Km1Size.strokeThick),
          ),
          child: InkWell(
            onTap: onTap,
            borderRadius: radius,
            child: ConstrainedBox(
              constraints: BoxConstraints(minHeight: context.km1Target),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: Km1Space.lg, vertical: Km1Space.md),
                child: Row(children: [
                  Expanded(
                    child: Text(text,
                        style: Km1Text.body1.copyWith(color: state == _ChoiceState.other ? c.inkSecondary : c.ink)),
                  ),
                  if (label != null) ...[const SizedBox(width: Km1Space.sm), Km1Badge(label, tone: tone)],
                ]),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _DoneView extends StatelessWidget {
  const _DoneView({required this.book, required this.kb, required this.st});

  final QuizBook book;
  final KnowledgeBook kb;
  final QuizState st;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final missed = [for (final id in st.missedIds) book.questions.firstWhere((q) => q.id == id)];
    final rate = st.items.isEmpty ? 0 : (st.correct * 100 / st.items.length).round();
    return ContentColumn(children: [
      Km1Card(
        accent: true,
        child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
          Text.rich(TextSpan(children: [
            TextSpan(text: '${st.correct}', style: Km1Text.display.copyWith(color: c.brandInk)),
            TextSpan(text: ' / ${st.items.length} 問', style: Km1Text.subtitle2.copyWith(color: c.inkSecondary)),
          ])),
          const SizedBox(width: Km1Space.lg),
          Padding(
            padding: const EdgeInsets.only(bottom: Km1Space.sm),
            child: Text('正答率 $rate%', style: Km1Text.subtitle1.copyWith(color: c.brandInk)),
          ),
        ]),
      ),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),
      if (missed.isEmpty)
        Text('全問正解です。分類を変えて、ほかの知識も確かめられます。', style: Km1Text.body1Para.copyWith(color: c.ink))
      else ...[
        SectionTitle('間違えた問題', trailing: Text('${missed.length} 問', style: Km1Text.caption1.copyWith(color: c.inkSecondary))),
        for (final q in missed) ...[
          Builder(builder: (context) {
            final card = q.knowledgeId == null ? null : kb.itemById(q.knowledgeId!);
            return Km1Card(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(q.question, style: Km1Text.body1Strong.copyWith(color: c.ink)),
                const SizedBox(height: Km1Space.xxs),
                Text('正解：${q.choices[q.answer]}', style: Km1Text.body1.copyWith(color: c.successInk)),
                const SizedBox(height: Km1Space.xxs),
                Text(q.explanation, style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
                if (card != null) ...[
                  const SizedBox(height: Km1Space.xs),
                  TextButton(
                    onPressed: () => context.go('/knowledge/${card.id}'),
                    child: Text('知識カード「${card.title}」を読む'),
                  ),
                ],
              ]),
            );
          }),
          const SizedBox(height: Km1SpaceRole.collectionItemGapRegular),
        ],
      ],
    ]);
  }
}
