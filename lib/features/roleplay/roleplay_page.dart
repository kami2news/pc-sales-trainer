import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../data/content_providers.dart';
import '../../km1/km1_theme.dart';
import '../../km1/km1_widgets.dart';
import '../../models/scenario.dart';
import '../../util.dart';
import '../../widgets/common.dart';
import 'roleplay_controller.dart';
import 'roleplay_logic.dart';

class RoleplayPage extends ConsumerWidget {
  const RoleplayPage({super.key, required this.scenarioId});

  final String scenarioId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final book = ref.watch(scenarioBookProvider);
    return book.when(
      loading: () => Scaffold(
        appBar: km1TopBar(context, 'ロールプレイ', back: true, fallback: '/roleplay'),
        body: AsyncBody(value: book, data: (_) => const SizedBox.shrink()),
      ),
      error: (e, st) => Scaffold(
        appBar: km1TopBar(context, 'ロールプレイ', back: true, fallback: '/roleplay'),
        body: AsyncBody(value: book, data: (_) => const SizedBox.shrink()),
      ),
      data: (b) {
        final s = b.byId(scenarioId);
        if (s == null) {
          return Scaffold(
            appBar: km1TopBar(context, 'ロールプレイ', back: true, fallback: '/roleplay'),
            body: const Padding(
              padding: EdgeInsets.all(Km1Space.lg),
              child: Km1EmptyState(
                title: 'このシナリオは見つかりません',
                body: 'シナリオの一覧から選び直します。',
              ),
            ),
          );
        }
        return _RoleplayView(scenario: s, note: b.note);
      },
    );
  }
}

class _RoleplayView extends ConsumerWidget {
  const _RoleplayView({required this.scenario, required this.note});

  final Scenario scenario;
  final String note;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final st = ref.watch(roleplayProvider(scenario));
    final ctl = ref.read(roleplayProvider(scenario).notifier);
    final body = switch (st.phase) {
      RoleplayPhase.hearing => _HearingView(scenario: scenario, st: st, ctl: ctl),
      RoleplayPhase.proposal => _ProposalView(scenario: scenario, st: st, ctl: ctl, note: note),
      RoleplayPhase.order => _OrderView(scenario: scenario, st: st, ctl: ctl),
      RoleplayPhase.concern => _ConcernView(scenario: scenario, st: st, ctl: ctl),
      RoleplayPhase.result => _ResultView(scenario: scenario, st: st, score: ctl.score),
    };
    return Scaffold(
      appBar: km1TopBar(context, scenario.title, back: true, fallback: '/roleplay'),
      body: Column(children: [
        _PhaseHeader(phase: st.phase),
        Expanded(child: body),
      ]),
      bottomNavigationBar: _ActionBar(scenario: scenario, st: st, ctl: ctl),
    );
  }
}

/// いまどの段階かを、文言と細い棒で示す / Current step in words and a thin bar
class _PhaseHeader extends StatelessWidget {
  const _PhaseHeader({required this.phase});

  final RoleplayPhase phase;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    const steps = [RoleplayPhase.hearing, RoleplayPhase.proposal, RoleplayPhase.order, RoleplayPhase.concern];
    final done = phase == RoleplayPhase.result;
    final i = done ? steps.length : steps.indexOf(phase);
    final text = done ? '練習の結果' : 'ステップ ${i + 1} / ${steps.length}　${phase.label}';
    final next = (!done && i + 1 < steps.length) ? '次：${steps[i + 1].label}' : null;
    return Container(
      color: c.surface,
      padding: const EdgeInsets.fromLTRB(Km1Space.lg, Km1Space.md, Km1Space.lg, Km1Space.md),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(child: Text(text, style: Km1Text.body1Strong.copyWith(color: c.ink))),
          if (next != null) Text(next, style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
        ]),
        const SizedBox(height: Km1Space.sm),
        ExcludeSemantics(
          child: ClipRRect(
            borderRadius: BorderRadius.circular(Km1Radius.circular),
            child: LinearProgressIndicator(
              value: i / steps.length,
              minHeight: 4,
              backgroundColor: c.surfaceMuted,
              color: c.brand,
            ),
          ),
        ),
      ]),
    );
  }
}

/// 画面下の操作。主な操作は右、戻る操作は左 / Bottom actions: primary right, back left
class _ActionBar extends StatelessWidget {
  const _ActionBar({required this.scenario, required this.st, required this.ctl});

  final Scenario scenario;
  final RoleplayState st;
  final RoleplayController ctl;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    Widget? back;
    late Widget primary;
    switch (st.phase) {
      case RoleplayPhase.hearing:
        primary = FilledButton(
          onPressed: () {
            if (st.askedIds.isEmpty) {
              showReason(context, 'まだ何も聞いていません。1 つ以上聞いてから提案に進みます。');
              return;
            }
            ctl.goTo(RoleplayPhase.proposal);
          },
          child: const Text('提案に進む'),
        );
      case RoleplayPhase.proposal:
        back = OutlinedButton(onPressed: () => ctl.goTo(RoleplayPhase.hearing), child: const Text('ヒアリングに戻る'));
        primary = FilledButton(
          onPressed: () {
            if (st.candidateId == null) {
              showReason(context, '提案する機種を 1 つ選びます。');
              return;
            }
            ctl.goTo(RoleplayPhase.order);
          },
          child: const Text('この機種で提案する'),
        );
      case RoleplayPhase.order:
        back = OutlinedButton(onPressed: () => ctl.goTo(RoleplayPhase.proposal), child: const Text('機種を選び直す'));
        primary = FilledButton(
          onPressed: () {
            final left = RoleplayPoints.orderPicks - st.orderIds.length;
            if (left > 0) {
              showReason(context, '話す材料をあと $left つ選びます。');
              return;
            }
            ctl.goTo(RoleplayPhase.concern);
          },
          child: const Text('この順番で説明する'),
        );
      case RoleplayPhase.concern:
        back = OutlinedButton(onPressed: () => ctl.goTo(RoleplayPhase.order), child: const Text('順番を選び直す'));
        primary = FilledButton(
          onPressed: () {
            if (st.concernOptionId == null) {
              showReason(context, 'お客様への返し方を 1 つ選びます。');
              return;
            }
            ctl.finish();
          },
          child: const Text('この言葉で返す'),
        );
      case RoleplayPhase.result:
        back = OutlinedButton(onPressed: () => context.go('/roleplay'), child: const Text('シナリオ一覧へ'));
        primary = FilledButton(onPressed: ctl.restart, child: const Text('もう一度練習する'));
    }
    return Container(
      decoration: BoxDecoration(
        color: c.surface,
        border: Border(top: BorderSide(color: c.strokeSubtle)),
      ),
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: Km1Space.lg, vertical: Km1Space.md),
          child: Row(children: [
            if (back != null) back,
            const Spacer(),
            primary,
          ]),
        ),
      ),
    );
  }
}

// ---------------------------------------------------------------------------
// 1. ヒアリング / Hearing
// ---------------------------------------------------------------------------

class _HearingView extends StatelessWidget {
  const _HearingView({required this.scenario, required this.st, required this.ctl});

  final Scenario scenario;
  final RoleplayState st;
  final RoleplayController ctl;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final asked = [
      for (final id in st.askedIds) scenario.questions.firstWhere((q) => q.id == id),
    ];
    final open = scenario.questions.where((q) => !st.askedIds.contains(q.id)).toList();
    final left = ctl.remainingQuestions;
    return ContentColumn(children: [
      Km1Card(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            Expanded(child: Text(scenario.persona, style: Km1Text.body1Strong.copyWith(color: c.ink))),
            Km1Badge(difficultyLabel(scenario.difficulty)),
          ]),
          const SizedBox(height: Km1Space.xs),
          Text(scenario.situation, style: Km1Text.body1Para.copyWith(color: c.inkSecondary)),
        ]),
      ),
      const SizedBox(height: Km1Space.lg),
      ChatBubble(text: scenario.opening, fromStaff: false),
      for (final q in asked) ...[
        ChatBubble(text: q.text, fromStaff: true),
        ChatBubble(text: q.answer, fromStaff: false),
      ],
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),
      SectionTitle(
        '次に聞くこと',
        trailing: Km1Badge('質問はあと $left 回', tone: left <= 1 ? BadgeTone.warning : BadgeTone.neutral),
      ),
      if (left <= 0)
        Text('質問できる回数を使い切りました。聞き取れたことをもとに提案します。',
            style: Km1Text.body1Para.copyWith(color: c.inkSecondary))
      else ...[
        Text('どれを聞くかで、提案の質が変わります。', style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
        const SizedBox(height: Km1Space.sm),
        for (final q in open) ...[
          Km1Card(
            onTap: () => ctl.ask(q.id),
            semanticLabel: '聞く：${q.text}',
            padding: const EdgeInsets.symmetric(horizontal: Km1Space.lg, vertical: Km1Space.md),
            child: Text('「${q.text}」', style: Km1Text.body1.copyWith(color: c.ink)),
          ),
          const SizedBox(height: Km1SpaceRole.collectionItemGapRegular),
        ],
      ],
    ]);
  }
}

// ---------------------------------------------------------------------------
// 2. 機種の提案 / Proposal
// ---------------------------------------------------------------------------

class _ProposalView extends StatelessWidget {
  const _ProposalView({required this.scenario, required this.st, required this.ctl, required this.note});

  final Scenario scenario;
  final RoleplayState st;
  final RoleplayController ctl;
  final String note;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final revealed = revealedNeedIds(scenario, st.askedIds);
    final notes = scenario.needs.where((n) => revealed.contains(n.id)).toList();
    return ContentColumn(children: [
      Km1Card(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const SectionTitle('メモ：聞き取れたこと'),
          if (notes.isEmpty)
            Text('まだ何も聞き取れていません。', style: Km1Text.body1.copyWith(color: c.inkSecondary))
          else
            for (final n in notes) BulletText(n.label),
        ]),
      ),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),
      const SectionTitle('どの機種を提案しますか'),
      if (note.isNotEmpty) ...[
        Text(note, style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
        const SizedBox(height: Km1Space.sm),
      ],
      for (final cand in scenario.candidates) ...[
        Km1Card(
          selected: st.candidateId == cand.id,
          onTap: () => ctl.selectCandidate(cand.id),
          semanticLabel: '${cand.name}、${cand.price}',
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              Expanded(child: Text(cand.name, style: Km1Text.body1Strong.copyWith(color: c.ink))),
              if (st.candidateId == cand.id) ...[
                const Km1Badge('提案する', tone: BadgeTone.brand),
                const SizedBox(width: Km1Space.sm),
              ],
              Text(cand.price, style: Km1Text.body1Strong.copyWith(color: c.brandInk)),
            ]),
            const SizedBox(height: Km1Space.xs),
            Wrap(
              spacing: Km1Space.sm,
              runSpacing: Km1Space.xs,
              children: [for (final sp in cand.specs) _SpecTag(sp)],
            ),
          ]),
        ),
        const SizedBox(height: Km1SpaceRole.collectionItemGapRegular),
      ],
    ]);
  }
}

class _SpecTag extends StatelessWidget {
  const _SpecTag(this.text);

  final String text;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: Km1Space.sm, vertical: Km1Space.xxs),
      decoration: BoxDecoration(
        color: c.surfaceSubtle,
        borderRadius: BorderRadius.circular(Km1Radius.md),
        border: Border.all(color: c.strokeSubtle),
      ),
      child: Text(text, style: Km1Text.caption1.copyWith(color: c.ink)),
    );
  }
}

// ---------------------------------------------------------------------------
// 3. 説明の順番 / Talk order
// ---------------------------------------------------------------------------

class _OrderView extends StatelessWidget {
  const _OrderView({required this.scenario, required this.st, required this.ctl});

  final Scenario scenario;
  final RoleplayState st;
  final RoleplayController ctl;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final cand = scenario.candidates.findOrNull((x) => x.id == st.candidateId);
    return ContentColumn(children: [
      if (cand != null)
        Text('提案する機種：${cand.name}', style: Km1Text.body1Strong.copyWith(color: c.ink)),
      const SizedBox(height: Km1Space.xs),
      Text('お客様に話す順に ${RoleplayPoints.orderPicks} つ選びます。もう一度押すと外れます。',
          style: Km1Text.body1Para.copyWith(color: c.inkSecondary)),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),
      for (final t in scenario.talkPoints) ...[
        Builder(builder: (context) {
          final pos = st.orderIds.indexOf(t.id);
          final selected = pos >= 0;
          return Km1Card(
            selected: selected,
            semanticLabel: selected ? '${pos + 1} 番目：${t.text}' : t.text,
            padding: const EdgeInsets.symmetric(horizontal: Km1Space.lg, vertical: Km1Space.md),
            onTap: () {
              final ok = ctl.toggleTalkPoint(t.id);
              if (!ok) showReason(context, '${RoleplayPoints.orderPicks} つまでです。外したい材料を押してから選び直します。');
            },
            child: Row(children: [
              _OrderMark(number: selected ? pos + 1 : null),
              const SizedBox(width: Km1Space.md),
              Expanded(child: Text(t.text, style: Km1Text.body1.copyWith(color: c.ink))),
            ]),
          );
        }),
        const SizedBox(height: Km1SpaceRole.collectionItemGapRegular),
      ],
    ]);
  }
}

/// 選んだ順番の数字。選んでいないときは空の丸 / Order number, or an empty ring
class _OrderMark extends StatelessWidget {
  const _OrderMark({this.number});

  final int? number;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final on = number != null;
    return ExcludeSemantics(
      child: Container(
        width: 28,
        height: 28,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: on ? c.brand : null,
          border: on ? null : Border.all(color: c.strokeStrong, width: Km1Size.strokeThin),
        ),
        child: on ? Text('$number', style: Km1Text.body1Strong.copyWith(color: c.onBrand)) : null,
      ),
    );
  }
}

// ---------------------------------------------------------------------------
// 4. 不安への対応 / Concern
// ---------------------------------------------------------------------------

class _ConcernView extends StatelessWidget {
  const _ConcernView({required this.scenario, required this.st, required this.ctl});

  final Scenario scenario;
  final RoleplayState st;
  final RoleplayController ctl;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final options = [
      for (final id in st.concernOrder) scenario.concern.options.firstWhere((o) => o.id == id),
    ];
    return ContentColumn(children: [
      Text('説明を聞いたお客様が、こう言いました。', style: Km1Text.body1Para.copyWith(color: c.inkSecondary)),
      const SizedBox(height: Km1Space.sm),
      ChatBubble(text: scenario.concern.line, fromStaff: false),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),
      const SectionTitle('どう返しますか'),
      for (final o in options) ...[
        Km1Card(
          selected: st.concernOptionId == o.id,
          onTap: () => ctl.selectConcern(o.id),
          semanticLabel: o.text,
          padding: const EdgeInsets.symmetric(horizontal: Km1Space.lg, vertical: Km1Space.md),
          child: Text('「${o.text}」', style: Km1Text.body1Para.copyWith(color: c.ink)),
        ),
        const SizedBox(height: Km1SpaceRole.collectionItemGapRegular),
      ],
    ]);
  }
}

// ---------------------------------------------------------------------------
// 5. 結果 / Result
// ---------------------------------------------------------------------------

class _ResultView extends StatelessWidget {
  const _ResultView({required this.scenario, required this.st, required this.score});

  final Scenario scenario;
  final RoleplayState st;
  final RoleplayScore score;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final asked = [for (final id in st.askedIds) scenario.questions.firstWhere((q) => q.id == id)];
    final missedKey = score.missedNeeds.where((n) => n.weight >= 2).toList();
    final missedOther = score.missedNeeds.where((n) => n.weight < 2).toList();
    final cand = scenario.candidates.findOrNull((x) => x.id == st.candidateId);
    final best = scenario.candidates.reduce((a, b) => a.fit >= b.fit ? a : b);
    final order = [for (final id in st.orderIds) scenario.talkPoints.firstWhere((t) => t.id == id)];
    final bestFirst = scenario.talkPoints.where((t) => t.bestFirst).toList();
    final opt = scenario.concern.options.findOrNull((o) => o.id == st.concernOptionId);
    final bestOpt = scenario.concern.options.reduce((a, b) => a.score >= b.score ? a : b);

    return ContentColumn(children: [
      // 主役は合計点だけ / the total is the single hero
      Km1Card(
        accent: true,
        child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
          Text.rich(TextSpan(children: [
            TextSpan(text: '${score.total}', style: Km1Text.display.copyWith(color: c.brandInk)),
            TextSpan(text: ' 点', style: Km1Text.subtitle2.copyWith(color: c.inkSecondary)),
          ])),
          const SizedBox(width: Km1Space.lg),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(bottom: Km1Space.sm),
              child: Text(score.grade, style: Km1Text.subtitle1.copyWith(color: c.brandInk)),
            ),
          ),
        ]),
      ),
      const SizedBox(height: Km1Space.md),
      Km1Card(
        child: Column(children: [
          ScoreBar(label: 'ヒアリング', score: score.hearing, max: RoleplayPoints.hearing),
          ScoreBar(label: '機種の提案', score: score.proposal, max: RoleplayPoints.proposal),
          ScoreBar(label: '説明の順番', score: score.order, max: RoleplayPoints.order),
          ScoreBar(label: '不安への対応', score: score.concern, max: RoleplayPoints.concern),
        ]),
      ),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),

      // ヒアリング
      const SectionTitle('ヒアリング'),
      Km1Card(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          for (final q in asked) ...[
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Expanded(child: Text('「${q.text}」', style: Km1Text.body1.copyWith(color: c.ink))),
              const SizedBox(width: Km1Space.sm),
              _qualityBadge(q.quality),
            ]),
            const SizedBox(height: Km1Space.xxs),
            Text(q.feedback, style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
            const SizedBox(height: Km1Space.md),
          ],
          if (missedKey.isNotEmpty) ...[
            Row(children: [
              const Km1Badge('聞き逃した大事なこと', tone: BadgeTone.danger),
              const SizedBox(width: Km1Space.sm),
              Text('${missedKey.length} 件', style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
            ]),
            const SizedBox(height: Km1Space.xs),
            for (final n in missedKey) BulletText(n.label),
            const SizedBox(height: Km1Space.sm),
          ],
          if (missedOther.isNotEmpty) ...[
            Text('ほかに聞けたこと', style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
            for (final n in missedOther) BulletText(n.label),
          ],
          if (score.missedNeeds.isEmpty)
            Text('お客様の要望をすべて聞き取れました。', style: Km1Text.body1.copyWith(color: c.successInk)),
        ]),
      ),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),

      // 提案
      const SectionTitle('機種の提案'),
      Km1Card(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          if (cand != null) ...[
            Row(children: [
              Expanded(child: Text(cand.name, style: Km1Text.body1Strong.copyWith(color: c.ink))),
              _fitBadge(cand.fit),
            ]),
            const SizedBox(height: Km1Space.xxs),
            Text(cand.feedback, style: Km1Text.body1Para.copyWith(color: c.inkSecondary)),
          ],
          if (cand == null || cand.id != best.id) ...[
            const SizedBox(height: Km1Space.md),
            Text('本命：${best.name}', style: Km1Text.body1Strong.copyWith(color: c.ink)),
            const SizedBox(height: Km1Space.xxs),
            Text(best.feedback, style: Km1Text.body1Para.copyWith(color: c.inkSecondary)),
          ],
        ]),
      ),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),

      // 説明の順番
      const SectionTitle('説明の順番'),
      Km1Card(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          for (var i = 0; i < order.length; i++) ...[
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              _OrderMark(number: i + 1),
              const SizedBox(width: Km1Space.md),
              Expanded(child: Text(order[i].text, style: Km1Text.body1.copyWith(color: c.ink))),
              const SizedBox(width: Km1Space.sm),
              order[i].relevant
                  ? const Km1Badge('用途に合う', tone: BadgeTone.success)
                  : const Km1Badge('関係が薄い', tone: BadgeTone.warning),
            ]),
            const SizedBox(height: Km1Space.sm),
          ],
          if (order.isNotEmpty && !order.first.bestFirst) ...[
            const SizedBox(height: Km1Space.xs),
            Text('最初は、次のどれかから話すと伝わりやすくなります。', style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
            for (final t in bestFirst) BulletText(t.text),
          ],
        ]),
      ),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),

      // 不安への対応
      const SectionTitle('不安への対応'),
      Km1Card(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          if (opt != null) ...[
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Expanded(child: Text('「${opt.text}」', style: Km1Text.body1.copyWith(color: c.ink))),
              const SizedBox(width: Km1Space.sm),
              _concernBadge(opt.score),
            ]),
            const SizedBox(height: Km1Space.xxs),
            Text(opt.feedback, style: Km1Text.body1Para.copyWith(color: c.inkSecondary)),
          ],
          if (opt == null || opt.id != bestOpt.id) ...[
            const SizedBox(height: Km1Space.md),
            Text('よりよい返し方', style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
            const SizedBox(height: Km1Space.xxs),
            Text('「${bestOpt.text}」', style: Km1Text.body1Para.copyWith(color: c.ink)),
          ],
        ]),
      ),
      const SizedBox(height: Km1SpaceRole.layoutSectionGap),

      // 模範の流れ
      const SectionTitle('模範の流れ'),
      Km1Card(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          for (var i = 0; i < scenario.modelFlow.length; i++) BulletText(scenario.modelFlow[i], mark: '${i + 1}.'),
        ]),
      ),
    ]);
  }

  Widget _qualityBadge(QuestionQuality q) => switch (q) {
        QuestionQuality.key => const Km1Badge('大事な質問', tone: BadgeTone.success),
        QuestionQuality.good => const Km1Badge('良い質問', tone: BadgeTone.brand),
        QuestionQuality.weak => const Km1Badge('見直したい質問', tone: BadgeTone.warning),
      };

  Widget _fitBadge(int fit) => switch (fit) {
        2 => const Km1Badge('本命', tone: BadgeTone.success),
        1 => const Km1Badge('比べる候補', tone: BadgeTone.brand),
        _ => const Km1Badge('合わない', tone: BadgeTone.warning),
      };

  Widget _concernBadge(int s) => switch (s) {
        2 => const Km1Badge('安心につながる', tone: BadgeTone.success),
        1 => const Km1Badge('あと一言', tone: BadgeTone.brand),
        _ => const Km1Badge('見直したい', tone: BadgeTone.warning),
      };
}
