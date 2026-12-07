import 'package:flutter/material.dart';
import 'data/catalog_repository.dart';
import 'models/vehicle_catalog.dart';
import 'screens/directory_screen.dart';

void main() {
  runApp(const AutoSpecApp());
}

class AutoSpecApp extends StatefulWidget {
  const AutoSpecApp({
    super.key,
    this.repository = const CatalogRepository(),
    this.preloadedCatalog,
  });

  final CatalogRepository repository;
  final VehicleCatalogPayload? preloadedCatalog;

  @override
  State<AutoSpecApp> createState() => _AutoSpecAppState();
}

class _AutoSpecAppState extends State<AutoSpecApp> {
  bool _isDarkMode = false;
  late final Future<VehicleCatalogPayload> _catalogFuture;

  @override
  void initState() {
    super.initState();
    _catalogFuture = widget.preloadedCatalog != null
        ? Future.value(widget.preloadedCatalog)
        : widget.repository.loadOfflineCatalog();
  }

  @override
  Widget build(BuildContext context) {
    const seed = Color(0xFFC93B2B);
    return MaterialApp(
      title: 'AutoSpec SA',
      debugShowCheckedModeBanner: false,
      themeMode: _isDarkMode ? ThemeMode.dark : ThemeMode.light,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: seed,
          brightness: Brightness.light,
        ),
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: seed,
          brightness: Brightness.dark,
        ),
      ),
      home: FutureBuilder<VehicleCatalogPayload>(
        future: _catalogFuture,
        builder: (context, snapshot) {
          if (snapshot.hasError) {
            return Scaffold(
              body: Center(
                child: Text('Failed to load offline catalog: ${snapshot.error}'),
              ),
            );
          }
          if (!snapshot.hasData) {
            return const Scaffold(
              body: Center(child: CircularProgressIndicator()),
            );
          }
          return DirectoryScreen(
            catalog: snapshot.data!,
            isDarkMode: _isDarkMode,
            onToggleTheme: () => setState(() => _isDarkMode = !_isDarkMode),
          );
        },
      ),
    );
  }
}
