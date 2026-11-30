import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../km1/km1_icons_b.dart';
import '../km1/km1_theme.dart';
import '../km1/km1_widgets.dart';

/// まとまりを載せる面（surface + shadow-2）。accent は画面の主役 1 つだけに使う（D44）。
/// Card surface; accent is for the single hero of a screen.
class Km1Card extends StatelessWidget {
  const Km1Card({
    super.key,
    required this.child,
    this.accent = false,
    this.selected = false,
    this.padding = const EdgeInsets.all(Km1SpaceRole.containerCardPaddingRegular),
    this.onTap,
    this.semanticLabel,
  });

  final Widget child;
  final bool accent;
  final bool selected;
  final EdgeInsetsGeometry padding;
  final VoidCallback? onTap;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final radius = BorderRadius.circular(Km1Radius.lg);
    final bg = accent || selected ? c.brandTint : c.surface;
    // 選んだ状態は色だけでなく 2px の枠でも示す / selection shown by a 2px border, not color alone
    final border = selected ? Border.all(color: c.brandStroke, width: Km1Size.strokeThick) : null;
    Widget body = Padding(padding: padding, child: child);
    if (onTap != null) {
      body = Material(
        type: MaterialType.transparency,
        child: InkWell(onTap: onTap, borderRadius: radius, child: body),
      );
    }
    return Semantics(
      container: true,
      button: onTap != null,
      selected: onTap != null ? selected : null,
      label: semanticLabel,
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: bg,
          borderRadius: radius,
          border: border,
          boxShadow: accent || selected ? null : Km1Shadow.shadow2,
        ),
        child: body,
      ),
    );
  }
}

enum BadgeTone { brand, success, warning, danger, neutral }

/// 状態や件数を示す小さなラベル（丸型・枠なし・淡い塗り＋濃い文字）
/// Small status label: pill, no border, tint fill with dark text.
class Km1Badge extends StatelessWidget {
  const Km1Badge(this.text, {super.key, this.tone = BadgeTone.neutral});

  final String text;
  final BadgeTone tone;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final (Color bg, Color fg) = switch (tone) {
      BadgeTone.brand => (c.brandTint, c.brandInk),
      BadgeTone.success => (c.successTint, c.successInk),
      BadgeTone.warning => (c.warningTint, c.warningInk),
      BadgeTone.danger => (c.dangerTint, c.dangerInk),
      BadgeTone.neutral => (c.surfaceMuted, c.inkSecondary),
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: Km1Space.sm, vertical: Km1Space.xxs),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(Km1Radius.circular)),
      child: Text(text, style: Km1Text.caption1.copyWith(color: fg, fontWeight: FontWeight.w600)),
    );
  }
}

/// 上部バーの「戻る」。Material のアイコンを使わず KM1 の矢印で描く。
/// Back button drawn with the KM1 arrow (no Material icons).
class Km1BackButton extends StatelessWidget {
  const Km1BackButton({super.key, this.fallbackLocation = '/'});

  final String fallbackLocation;

  @override
  Widget build(BuildContext context) {
    return IconButton(
      tooltip: '戻る',
      icon: const Km1BIcon(Km1BIconName.arrowLeft, inherit: true, size: Km1Size.iconMd),
      onPressed: () {
        if (context.canPop()) {
          context.pop();
        } else {
          context.go(fallbackLocation);
        }
      },
    );
  }
}

/// 上部バー。ライトは brand の塗り、ダークは surface-sunken（patterns.md「ナビゲーション」）。
/// Top bar: brand fill in light, surface-sunken in dark.
PreferredSizeWidget km1TopBar(BuildContext context, String title, {bool back = false, String fallback = '/', List<Widget>? actions}) {
  return AppBar(
    automaticallyImplyLeading: false,
    leading: back ? Km1BackButton(fallbackLocation: fallback) : null,
    title: Text(title),
    actions: actions,
  );
}

/// セクションの見出し / Section heading
class SectionTitle extends StatelessWidget {
  const SectionTitle(this.text, {super.key, this.trailing});

  final String text;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    return Semantics(
      header: true,
      child: Padding(
        padding: const EdgeInsets.only(bottom: Km1Space.sm),
        child: Row(children: [
          Expanded(child: Text(text, style: Km1Text.subtitle2.copyWith(color: c.ink))),
          if (trailing != null) trailing!,
        ]),
      ),
    );
  }
}

/// 読み物とフォームの 1 カラム（content-width 720px まで、左寄せ）。
/// One reading column up to 720px, aligned to the start.
class ContentColumn extends StatelessWidget {
  const ContentColumn({super.key, required this.children, this.padding});

  final List<Widget> children;
  final EdgeInsetsGeometry? padding;

  @override
  Widget build(BuildContext context) {
    final w = MediaQuery.sizeOf(context).width;
    final side = w >= Km1Breakpoint.xxl
        ? Km1Space.xxxl
        : w >= Km1Breakpoint.lg
            ? Km1Space.xxl
            : Km1Space.lg;
    return ListView(
      padding: padding ?? EdgeInsets.fromLTRB(side, Km1Space.lg, side, Km1Space.xxxl),
      children: [
        Align(
          alignment: AlignmentDirectional.topStart,
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: Km1Size.contentWidth),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: children),
          ),
        ),
      ],
    );
  }
}

/// 読み込み中・失敗の表示をそろえる / Shared loading and error display
class AsyncBody<T> extends StatelessWidget {
  const AsyncBody({super.key, required this.value, required this.data});

  final AsyncValue<T> value;
  final Widget Function(T data) data;

  @override
  Widget build(BuildContext context) {
    return value.when(
      data: data,
      loading: () => const Padding(
        padding: EdgeInsets.all(Km1Space.lg),
        child: Km1Skeleton(shape: Km1SkeletonShape.list, label: '内容を読み込み中'),
      ),
      error: (e, _) => Padding(
        padding: const EdgeInsets.all(Km1Space.lg),
        child: Km1EmptyState(
          title: '内容を読み込めませんでした',
          body: 'assets/content の JSON の書き方を確認してください。（$e）',
        ),
      ),
    );
  }
}

/// 点数の横棒。色だけでなく数字を必ず添える / Score bar, always with the number
class ScoreBar extends StatelessWidget {
  const ScoreBar({super.key, required this.label, required this.score, required this.max});

  final String label;
  final int score;
  final int max;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final ratio = max == 0 ? 0.0 : (score / max).clamp(0.0, 1.0);
    return Semantics(
      label: '$label $score 点（$max 点中）',
      child: ExcludeSemantics(
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: Km1Space.xs),
          child: Row(children: [
            SizedBox(width: 112, child: Text(label, style: Km1Text.body1.copyWith(color: c.ink))),
            Expanded(
              child: ClipRRect(
                borderRadius: BorderRadius.circular(Km1Radius.circular),
                child: LinearProgressIndicator(
                  value: ratio,
                  minHeight: 8,
                  backgroundColor: c.surfaceMuted,
                  color: c.brand,
                ),
              ),
            ),
            const SizedBox(width: Km1Space.md),
            SizedBox(
              width: 72,
              child: Text.rich(
                TextSpan(children: [
                  TextSpan(text: '$score', style: Km1Text.body1Strong.copyWith(color: c.ink)),
                  TextSpan(text: ' / $max 点', style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
                ]),
                textAlign: TextAlign.end,
                style: const TextStyle(fontFeatures: [FontFeature.tabularFigures()]),
              ),
            ),
          ]),
        ),
      ),
    );
  }
}

/// 会話の吹き出し。お客様は左、店員（自分）は右 / Chat bubble: customer left, staff right
class ChatBubble extends StatelessWidget {
  const ChatBubble({super.key, required this.text, required this.fromStaff, this.speaker});

  final String text;
  final bool fromStaff;
  final String? speaker;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    final who = speaker ?? (fromStaff ? 'あなた' : 'お客様');
    return Semantics(
      label: '$who：$text',
      child: ExcludeSemantics(
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: Km1Space.xs),
          child: Align(
            alignment: fromStaff ? AlignmentDirectional.centerEnd : AlignmentDirectional.centerStart,
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 520),
              child: Column(
                crossAxisAlignment: fromStaff ? CrossAxisAlignment.end : CrossAxisAlignment.start,
                children: [
                  Text(who, style: Km1Text.caption1.copyWith(color: c.inkSecondary)),
                  const SizedBox(height: Km1Space.xxs),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: Km1Space.md, vertical: Km1Space.sm),
                    decoration: BoxDecoration(
                      color: fromStaff ? c.brandTint : c.surface,
                      borderRadius: BorderRadius.circular(Km1Radius.xl),
                      border: fromStaff ? null : Border.all(color: c.stroke),
                    ),
                    child: Text(text, style: Km1Text.body1.copyWith(color: c.ink)),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// 「・」付きの箇条書き / Bulleted line
class BulletText extends StatelessWidget {
  const BulletText(this.text, {super.key, this.mark = '・'});

  final String text;
  final String mark;

  @override
  Widget build(BuildContext context) {
    final c = context.km1;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: Km1Space.xxs),
      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(mark, style: Km1Text.body1.copyWith(color: c.inkSecondary)),
        const SizedBox(width: Km1Space.xs),
        Expanded(child: Text(text, style: Km1Text.body1Para.copyWith(color: c.ink))),
      ]),
    );
  }
}

/// 押せないボタンの代わりに、押したときに理由を出す（KM1：無効にせず理由を示す）
/// Explain why an action can't run yet, instead of disabling the button.
void showReason(BuildContext context, String message) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(message)));
}
