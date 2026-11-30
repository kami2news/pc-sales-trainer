import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pc_sales_trainer/app.dart';
import 'package:pc_sales_trainer/km1/km1_theme.dart';
import 'package:pc_sales_trainer/widgets/common.dart';

void main() {
  testWidgets('点数の棒が数字つきで表示される', (tester) async {
    await tester.pumpWidget(MaterialApp(
      theme: appTheme(Km1Theme.light()),
      home: const Scaffold(body: ScoreBar(label: 'ヒアリング', score: 32, max: 40)),
    ));
    expect(find.text('ヒアリング'), findsOneWidget);
    expect(find.textContaining('32'), findsOneWidget);
  });

  testWidgets('上部バーはライトで brand の塗りになる', (tester) async {
    final theme = appTheme(Km1Theme.light());
    final c = theme.extension<Km1Colors>()!;
    expect(theme.appBarTheme.backgroundColor, c.brand);
    expect(theme.scaffoldBackgroundColor, c.canvas);
  });
}
