import 'dart:math' as math;

const String notStatedByOem = 'Not stated by OEM';

/// Formats integer ZAR cents (64-bit int) into standard South African Rand display.
String formatZarFromCents(int cents) {
  final isNegative = cents < 0;
  final absCents = cents.abs();
  final rands = absCents ~/ 100;
  final digits = rands.toString();
  final buf = StringBuffer();
  for (var i = 0; i < digits.length; i++) {
    final posFromRight = digits.length - i;
    buf.write(digits[i]);
    if (posFromRight > 1 && posFromRight % 3 == 1) {
      buf.write(',');
    }
  }
  return '${isNegative ? '-' : ''}R ${buf.toString()}';
}

class VehiclePerformance {
  const VehiclePerformance({
    this.zeroTo100Sec,
    this.quarterMileSec,
    this.quarterMileTrapKmh,
    this.topSpeedKmh,
    this.kerbWeightKg,
  });

  final double? zeroTo100Sec;
  final double? quarterMileSec;
  final double? quarterMileTrapKmh;
  final double? topSpeedKmh;
  final double? kerbWeightKg;

  String get zeroTo100Label =>
      zeroTo100Sec == null ? notStatedByOem : '${zeroTo100Sec!.toStringAsFixed(1)} s';

  String get topSpeedLabel =>
      topSpeedKmh == null ? notStatedByOem : '${topSpeedKmh!.toStringAsFixed(0)} km/h';

  String get kerbWeightLabel =>
      kerbWeightKg == null ? notStatedByOem : '${kerbWeightKg!.toStringAsFixed(0)} kg';

  factory VehiclePerformance.fromJson(Map<String, dynamic> json) {
    return VehiclePerformance(
      zeroTo100Sec: (json['zeroTo100Sec'] as num?)?.toDouble(),
      quarterMileSec: (json['quarterMileSec'] as num?)?.toDouble(),
      quarterMileTrapKmh: (json['quarterMileTrapKmh'] as num?)?.toDouble(),
      topSpeedKmh: (json['topSpeedKmh'] as num?)?.toDouble(),
      kerbWeightKg: (json['kerbWeightKg'] as num?)?.toDouble(),
    );
  }
}

class VehicleTrimModel {
  const VehicleTrimModel({
    required this.id,
    required this.name,
    required this.priceZar,
    required this.priceCents,
    required this.sourceUrl,
    required this.verifiedAt,
    required this.powerKw,
    required this.powerHp,
    required this.torqueNm,
    required this.drivetrain,
    required this.gearbox,
    this.engineLabel,
    this.fuelEconomyL100km,
    this.energyConsumptionKwh100km,
    this.claimedRangeKm,
    this.zeroTo100Sec,
    this.wheelSize,
    this.brakeSummary,
  });

  final String id;
  final String name;
  final String? engineLabel;
  final int priceZar;
  final int priceCents;
  final String sourceUrl;
  final String verifiedAt;
  final int powerKw;
  final int powerHp;
  final int torqueNm;
  final String drivetrain;
  final String gearbox;
  final double? fuelEconomyL100km;
  final double? energyConsumptionKwh100km;
  final double? claimedRangeKm;
  final double? zeroTo100Sec;
  final String? wheelSize;
  final String? brakeSummary;

  String get formattedPrice => formatZarFromCents(priceCents);

  String get consumptionLabel {
    if (fuelEconomyL100km != null) {
      return '${fuelEconomyL100km!.toStringAsFixed(1)} L/100km';
    }
    if (energyConsumptionKwh100km != null) {
      return '${energyConsumptionKwh100km!.toStringAsFixed(1)} kWh/100km';
    }
    return notStatedByOem;
  }

  factory VehicleTrimModel.fromJson(Map<String, dynamic> json) {
    final priceZar = (json['priceZar'] as num).toInt();
    final priceCents = (json['priceCents'] as num?)?.toInt() ?? priceZar * 100;
    return VehicleTrimModel(
      id: json['id'] as String,
      name: json['name'] as String,
      engineLabel: json['engineLabel'] as String?,
      priceZar: priceZar,
      priceCents: priceCents,
      sourceUrl: json['sourceUrl'] as String,
      verifiedAt: json['verifiedAt'] as String,
      powerKw: (json['powerKw'] as num).toInt(),
      powerHp: (json['powerHp'] as num).toInt(),
      torqueNm: (json['torqueNm'] as num).toInt(),
      drivetrain: json['drivetrain'] as String,
      gearbox: json['gearbox'] as String,
      fuelEconomyL100km: (json['fuelEconomyL100km'] as num?)?.toDouble(),
      energyConsumptionKwh100km:
          (json['energyConsumptionKwh100km'] as num?)?.toDouble(),
      claimedRangeKm: (json['claimedRangeKm'] as num?)?.toDouble(),
      zeroTo100Sec: (json['zeroTo100Sec'] as num?)?.toDouble(),
      wheelSize: json['wheelSize'] as String?,
      brakeSummary: json['brakeSummary'] as String?,
    );
  }
}

class VehicleRecord {
  const VehicleRecord({
    required this.id,
    required this.brand,
    required this.model,
    required this.generation,
    required this.year,
    required this.bodyStyle,
    required this.sourceUrl,
    required this.verifiedAt,
    required this.basePriceCents,
    required this.basePriceZar,
    required this.powertrainType,
    required this.engineCode,
    required this.fuelType,
    required this.powerKw,
    required this.powerHp,
    required this.torqueNm,
    required this.drivetrain,
    required this.gearbox,
    required this.performance,
    required this.trims,
    this.engineCapacityCc,
    this.fuelEconomyL100km,
    this.energyConsumptionKwh100km,
    this.claimedRangeKm,
    this.warranty,
    this.servicePlan,
    this.everydaySummary,
  });

  final String id;
  final String brand;
  final String model;
  final String generation;
  final int year;
  final String bodyStyle;
  final String sourceUrl;
  final String verifiedAt;
  final int basePriceCents;
  final int basePriceZar;
  final String powertrainType;
  final String engineCode;
  final int? engineCapacityCc;
  final String fuelType;
  final int powerKw;
  final int powerHp;
  final int torqueNm;
  final String drivetrain;
  final String gearbox;
  final double? fuelEconomyL100km;
  final double? energyConsumptionKwh100km;
  final double? claimedRangeKm;
  final String? warranty;
  final String? servicePlan;
  final String? everydaySummary;
  final VehiclePerformance performance;
  final List<VehicleTrimModel> trims;

  String get displayName => '$brand $model';
  String get formattedBasePrice => formatZarFromCents(basePriceCents);

  String get fuelEconomyLabel {
    if (fuelEconomyL100km != null) {
      return '${fuelEconomyL100km!.toStringAsFixed(1)} L/100km';
    }
    if (energyConsumptionKwh100km != null) {
      return '${energyConsumptionKwh100km!.toStringAsFixed(1)} kWh/100km';
    }
    return notStatedByOem;
  }

  String get claimedRangeLabel =>
      claimedRangeKm == null ? notStatedByOem : '${claimedRangeKm!.toStringAsFixed(0)} km';

  factory VehicleRecord.fromJson(Map<String, dynamic> json) {
    final basePriceZar = (json['basePriceZar'] as num).toInt();
    final basePriceCents =
        (json['basePriceCents'] as num?)?.toInt() ?? basePriceZar * 100;
    final trimsJson = (json['trims'] as List<dynamic>? ?? const []);
    return VehicleRecord(
      id: json['id'] as String,
      brand: json['brand'] as String,
      model: json['model'] as String,
      generation: json['generation'] as String? ?? notStatedByOem,
      year: (json['year'] as num).toInt(),
      bodyStyle: json['bodyStyle'] as String,
      sourceUrl: json['sourceUrl'] as String,
      verifiedAt: json['verifiedAt'] as String,
      basePriceCents: basePriceCents,
      basePriceZar: basePriceZar,
      powertrainType: json['powertrainType'] as String,
      engineCode: json['engineCode'] as String,
      engineCapacityCc: (json['engineCapacityCc'] as num?)?.toInt(),
      fuelType: json['fuelType'] as String,
      powerKw: (json['powerKw'] as num).toInt(),
      powerHp: (json['powerHp'] as num).toInt(),
      torqueNm: (json['torqueNm'] as num).toInt(),
      drivetrain: json['drivetrain'] as String,
      gearbox: json['gearbox'] as String,
      fuelEconomyL100km: (json['fuelEconomyL100km'] as num?)?.toDouble(),
      energyConsumptionKwh100km:
          (json['energyConsumptionKwh100km'] as num?)?.toDouble(),
      claimedRangeKm: (json['claimedRangeKm'] as num?)?.toDouble(),
      warranty: json['warranty'] as String?,
      servicePlan: json['servicePlan'] as String?,
      everydaySummary: json['everydaySummary'] as String?,
      performance: VehiclePerformance.fromJson(
        (json['performance'] as Map<String, dynamic>? ?? const {}),
      ),
      trims: trimsJson
          .map((e) => VehicleTrimModel.fromJson(e as Map<String, dynamic>))
          .toList(growable: false),
    );
  }
}

class VehicleCatalogPayload {
  const VehicleCatalogPayload({
    required this.schemaVersion,
    required this.regionCode,
    required this.currencyCode,
    required this.verifiedAt,
    required this.totalModels,
    required this.vehicles,
  });

  final String schemaVersion;
  final String regionCode;
  final String currencyCode;
  final String verifiedAt;
  final int totalModels;
  final List<VehicleRecord> vehicles;

  factory VehicleCatalogPayload.fromJson(Map<String, dynamic> json) {
    final list = (json['vehicles'] as List<dynamic>)
        .map((e) => VehicleRecord.fromJson(e as Map<String, dynamic>))
        .toList(growable: false);
    return VehicleCatalogPayload(
      schemaVersion: json['schemaVersion'] as String,
      regionCode: json['regionCode'] as String,
      currencyCode: json['currencyCode'] as String,
      verifiedAt: json['verifiedAt'] as String,
      totalModels: (json['totalModels'] as num).toInt(),
      vehicles: list,
    );
  }
}

class TcoEstimate {
  const TcoEstimate({
    required this.monthlyInstallmentCents,
    required this.balloonResidualCents,
    required this.monthlyFuelCents,
    required this.totalMonthlyBudgetCents,
  });

  final int monthlyInstallmentCents;
  final int balloonResidualCents;
  final int? monthlyFuelCents;
  final int totalMonthlyBudgetCents;
}

/// Deterministic integer-cent South African balloon finance & fuel TCO calculator.
TcoEstimate calculateSaTco({
  required int vehiclePriceCents,
  double depositPct = 10.0,
  double balloonPct = 30.0,
  double annualInterestRatePct = 11.25,
  int termMonths = 72,
  int monthlyKm = 1500,
  double? fuelEconomyL100km,
  int fuelPriceCentsPerLitre = 2245,
}) {
  final depositCents = ((vehiclePriceCents * depositPct) / 100.0).round();
  final balloonCents = ((vehiclePriceCents * balloonPct) / 100.0).round();
  final principalCents = math.max(0, vehiclePriceCents - depositCents);
  final monthlyRate = (annualInterestRatePct / 100.0) / 12.0;

  int installmentCents;
  if (monthlyRate <= 0) {
    installmentCents = ((principalCents - balloonCents) / termMonths).round();
  } else {
    final factor = math.pow(1 + monthlyRate, termMonths).toDouble();
    final pvBalloon = balloonCents / factor;
    final financedNet = math.max(0.0, principalCents - pvBalloon);
    installmentCents =
        ((financedNet * (monthlyRate * factor)) / (factor - 1)).round();
  }

  final int? monthlyFuelCents = fuelEconomyL100km == null
      ? null
      : ((monthlyKm / 100.0) * fuelEconomyL100km * fuelPriceCentsPerLitre).round();

  return TcoEstimate(
    monthlyInstallmentCents: installmentCents,
    balloonResidualCents: balloonCents,
    monthlyFuelCents: monthlyFuelCents,
    totalMonthlyBudgetCents: installmentCents + (monthlyFuelCents ?? 0),
  );
}
