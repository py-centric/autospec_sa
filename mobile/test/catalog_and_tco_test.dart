import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:autospec_sa_mobile/main.dart';
import 'package:autospec_sa_mobile/models/vehicle_catalog.dart';

void main() {
  late VehicleCatalogPayload catalog;

  setUpAll(() {
    final file = File('assets/verified_catalog_dec2026.json');
    expect(file.existsSync(), isTrue, reason: 'Bundled offline catalog must exist');
    final decoded = jsonDecode(file.readAsStringSync()) as Map<String, dynamic>;
    catalog = VehicleCatalogPayload.fromJson(decoded);
  });

  test('Offline catalog contains >= 25 verified Dec 2026 SA models with integer-cent ZAR pricing', () {
    expect(catalog.regionCode, 'ZA');
    expect(catalog.currencyCode, 'ZAR');
    expect(catalog.verifiedAt, '2026-12-07');
    expect(catalog.vehicles.length, greaterThanOrEqualTo(25));
    expect(catalog.totalModels, catalog.vehicles.length);

    for (final v in catalog.vehicles) {
      expect(v.sourceUrl.startsWith('https://topauto.co.za/car-prices/'), isTrue);
      expect(v.verifiedAt, '2026-12-07');
      expect(v.basePriceCents, v.basePriceZar * 100);
      expect(v.performance.zeroTo100Label, notStatedByOem);
      expect(v.claimedRangeLabel, notStatedByOem);
      expect(v.trims, isNotEmpty);
    }
  });

  test('formatZarFromCents and calculateSaTco compute exact integer-cent ZAR outputs', () {
    expect(formatZarFromCents(37970000), 'R 379,700');
    expect(formatZarFromCents(28900000), 'R 289,000');

    final tco = calculateSaTco(
      vehiclePriceCents: 37970000,
      depositPct: 10,
      balloonPct: 30,
      annualInterestRatePct: 11.25,
      termMonths: 72,
      monthlyKm: 1500,
      fuelEconomyL100km: 7.1,
      fuelPriceCentsPerLitre: 2015,
    );
    expect(tco.balloonResidualCents, 11391000);
    expect(tco.monthlyInstallmentCents, greaterThan(400000));
    expect(tco.monthlyFuelCents, greaterThan(200000));
    expect(
      tco.totalMonthlyBudgetCents,
      tco.monthlyInstallmentCents + tco.monthlyFuelCents!,
    );
  });

  testWidgets('DirectoryScreen searches vehicles and navigates to VehicleDetailTcoScreen',
      (WidgetTester tester) async {
    await tester.pumpWidget(AutoSpecApp(preloadedCatalog: catalog));
    await tester.pumpAndSettle();

    expect(find.text('AutoSpec SA'), findsOneWidget);
    expect(find.text('Built by PyCentric'), findsOneWidget);

    await tester.enterText(find.byKey(const Key('directory_search_field')), 'Starlet');
    await tester.pumpAndSettle();

    expect(find.text('Toyota Starlet'), findsOneWidget);
    await tester.tap(find.text('Toyota Starlet'));
    await tester.pumpAndSettle();

    expect(find.text('Verified OEM Specifications'), findsOneWidget);
    expect(find.text(notStatedByOem), findsWidgets);

    await tester.scrollUntilVisible(
      find.text('SA Balloon Finance & Fuel TCO Calculator'),
      300,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('SA Balloon Finance & Fuel TCO Calculator'), findsOneWidget);
  });
}
