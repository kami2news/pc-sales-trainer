import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'features/home/home_page.dart';
import 'features/knowledge/knowledge_detail_page.dart';
import 'features/knowledge/knowledge_list_page.dart';
import 'features/quiz/quiz_page.dart';
import 'features/roleplay/roleplay_page.dart';
import 'features/roleplay/scenario_list_page.dart';
import 'km1/km1_icons_b.dart';
import 'km1/km1_theme.dart';

class PcSalesTrainerApp extends ConsumerWidget {
  const PcSalesTrainerApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return MaterialApp.router(
      title: 'PC接客トレーナー',
      debugShowCheckedModeBanner: false,
      theme: appTheme(Km1Theme.light()),
      darkTheme: appTheme(Km1Theme.dark()),
      themeMode: ThemeMode.system,
      // 日本語の字形で表示するため ja を指定（未指定だと中国語の字形になる端末がある）
      // Japanese locale so CJK text uses Japanese glyph shapes.
      locale: const Locale('ja', 'JP'),
      supportedLocales: const [Locale('ja', 'JP')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      routerConfig: ref.watch(routerProvider),
    );
  }
}

/// KM1 のテーマに、地の色（canvas）と上部バー（ライト: brand / ダーク: surface-sunken）を足す。
/// Adds the canvas background and the KM1 top bar to the KM1 theme.
ThemeData appTheme(ThemeData base) {
  final c = base.extension<Km1Colors>()!;
  final light = base.brightness == Brightness.light;
  final bar = light ? c.brand : c.surfaceSunken;
  final onBar = light ? c.onBrand : c.ink;
  return base.copyWith(
    scaffoldBackgroundColor: c.canvas,
    appBarTheme: AppBarTheme(
      backgroundColor: bar,
      foregroundColor: onBar,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      scrolledUnderElevation: 0,
      centerTitle: false,
      titleTextStyle: Km1Text.subtitle1.copyWith(color: onBar),
      iconTheme: IconThemeData(color: onBar, size: Km1Size.iconMd),
      actionsIconTheme: IconThemeData(color: onBar, size: Km1Size.iconMd),
    ),
  );
}

final _rootKey = GlobalKey<NavigatorState>();

final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    navigatorKey: _rootKey,
    initialLocation: '/',
    routes: [
      StatefulShellRoute.indexedStack(
        builder: (context, state, shell) => AppShell(shell: shell),
        branches: [
          StatefulShellBranch(routes: [
            GoRoute(path: '/', builder: (context, state) => const HomePage()),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(
              path: '/knowledge',
              builder: (context, state) => KnowledgeListPage(initialCategory: state.uri.queryParameters['cat']),
              routes: [
                GoRoute(
                  path: ':id',
                  builder: (context, state) => KnowledgeDetailPage(id: state.pathParameters['id']!),
                ),
              ],
            ),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(
              path: '/roleplay',
              builder: (context, state) => const ScenarioListPage(),
              routes: [
                // 練習中は下のタブを隠して集中できるようにする / hide tabs while practicing
                GoRoute(
                  path: ':id',
                  parentNavigatorKey: _rootKey,
                  builder: (context, state) => RoleplayPage(scenarioId: state.pathParameters['id']!),
                ),
              ],
            ),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(path: '/quiz', builder: (context, state) => const QuizPage()),
          ]),
        ],
      ),
    ],
  );
});

typedef _Dest = ({String label, Km1BIconName icon});

const List<_Dest> _destinations = [
  (label: 'ホーム', icon: Km1BIconName.home),
  (label: '知識', icon: Km1BIconName.book),
  (label: 'ロールプレイ', icon: Km1BIconName.chat),
  (label: 'クイズ', icon: Km1BIconName.taskList),
];

/// 狭い画面は下部のタブ、1024px 以上は常時表示のサイドバー（patterns.md）。
/// Bottom tabs on narrow screens, a persistent sidebar from 1024px.
class AppShell extends StatelessWidget {
  const AppShell({super.key, required this.shell});

  final StatefulNavigationShell shell;

  void _go(int i) => shell.goBranch(i, initialLocation: i == shell.currentIndex);

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= Km1Breakpoint.xl;
    if (wide) {
      return Scaffold(
        body: Row(children: [
          NavigationRail(
            selectedIndex: shell.currentIndex,
            onDestinationSelected: _go,
            labelType: NavigationRailLabelType.all,
            destinations: [
              for (final d in _destinations)
                NavigationRailDestination(
                  icon: Km1BIcon(d.icon, size: Km1Size.iconLg, inherit: true),
                  selectedIcon: Km1BIcon(d.icon, size: Km1Size.iconLg, filled: true, inherit: true),
                  label: Text(d.label),
                ),
            ],
          ),
          const VerticalDivider(width: 1),
          Expanded(child: shell),
        ]),
      );
    }
    return Scaffold(
      body: shell,
      bottomNavigationBar: NavigationBar(
        selectedIndex: shell.currentIndex,
        onDestinationSelected: _go,
        destinations: [
          for (final d in _destinations)
            NavigationDestination(
              icon: Km1BIcon(d.icon, size: Km1Size.iconLg, inherit: true),
              selectedIcon: Km1BIcon(d.icon, size: Km1Size.iconLg, filled: true, inherit: true),
              label: d.label,
            ),
        ],
      ),
    );
  }
}
