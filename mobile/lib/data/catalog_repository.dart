import 'dart:convert';
import 'package:flutter/services.dart';
import '../models/vehicle_catalog.dart';

class CatalogRepository {
  const CatalogRepository({
    this.assetPath = 'assets/verified_catalog_dec2026.json',
  });

  final String assetPath;

  Future<VehicleCatalogPayload> loadOfflineCatalog([AssetBundle? bundle]) async {
    final targetBundle = bundle ?? rootBundle;
    final raw = await targetBundle.loadString(assetPath);
    final decoded = jsonDecode(raw) as Map<String, dynamic>;
    return VehicleCatalogPayload.fromJson(decoded);
  }
}
