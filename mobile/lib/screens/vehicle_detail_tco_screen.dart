import 'package:flutter/material.dart';
import '../models/vehicle_catalog.dart';

class VehicleDetailTcoScreen extends StatefulWidget {
  const VehicleDetailTcoScreen({super.key, required this.vehicle});

  final VehicleRecord vehicle;

  @override
  State<VehicleDetailTcoScreen> createState() => _VehicleDetailTcoScreenState();
}

class _VehicleDetailTcoScreenState extends State<VehicleDetailTcoScreen> {
  int _selectedTrimIndex = 0;
  double _depositPct = 10;
  double _balloonPct = 30;
  double _interestRatePct = 11.25;
  final int _termMonths = 72;
  int _monthlyKm = 1500;

  @override
  Widget build(BuildContext context) {
    final v = widget.vehicle;
    final trim = v.trims.isNotEmpty
        ? v.trims[_selectedTrimIndex.clamp(0, v.trims.length - 1)]
        : null;
    final priceCents = trim?.priceCents ?? v.basePriceCents;
    final fuelL100 = trim?.fuelEconomyL100km ?? v.fuelEconomyL100km;

    final tco = calculateSaTco(
      vehiclePriceCents: priceCents,
      depositPct: _depositPct,
      balloonPct: _balloonPct,
      annualInterestRatePct: _interestRatePct,
      termMonths: _termMonths,
      monthlyKm: _monthlyKm,
      fuelEconomyL100km: fuelL100,
      fuelPriceCentsPerLitre: v.fuelType == 'Diesel' ? 2015 : 2245,
    );

    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(title: Text(v.displayName)),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    v.displayName,
                    style: theme.textTheme.headlineSmall?.copyWith(
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${v.generation} | ${v.bodyStyle} | ${v.powertrainType}',
                    style: theme.textTheme.bodyMedium,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    formatZarFromCents(priceCents),
                    style: theme.textTheme.headlineMedium?.copyWith(
                      color: theme.colorScheme.primary,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Verified ${v.verifiedAt} | Source: ${v.sourceUrl}',
                    style: theme.textTheme.labelSmall,
                  ),
                ],
              ),
            ),
          ),
          if (v.trims.length > 1) ...[
            const SizedBox(height: 12),
            Text('Select Verified Trim', style: theme.textTheme.titleMedium),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: List.generate(v.trims.length, (i) {
                final t = v.trims[i];
                return ChoiceChip(
                  label: Text('${t.name} (${t.formattedPrice})'),
                  selected: _selectedTrimIndex == i,
                  onSelected: (_) => setState(() => _selectedTrimIndex = i),
                );
              }),
            ),
          ],
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Verified OEM Specifications',
                    style: theme.textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const Divider(),
                  _SpecRow('Engine', trim?.engineLabel ?? v.engineCode),
                  _SpecRow(
                    'Output',
                    '${trim?.powerKw ?? v.powerKw} kW (${trim?.powerHp ?? v.powerHp} hp)',
                  ),
                  _SpecRow('Torque', '${trim?.torqueNm ?? v.torqueNm} Nm'),
                  _SpecRow('Gearbox', trim?.gearbox ?? v.gearbox),
                  _SpecRow('Drivetrain', trim?.drivetrain ?? v.drivetrain),
                  _SpecRow(
                    'Consumption',
                    trim?.consumptionLabel ?? v.fuelEconomyLabel,
                  ),
                  _SpecRow('0-100 km/h', v.performance.zeroTo100Label),
                  _SpecRow('Top Speed', v.performance.topSpeedLabel),
                  _SpecRow('Kerb Weight', v.performance.kerbWeightLabel),
                  _SpecRow('Claimed Range', v.claimedRangeLabel),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'SA Balloon Finance & Fuel TCO Calculator',
                    style: theme.textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const Divider(),
                  _SpecRow(
                    'Est. Monthly Installment',
                    formatZarFromCents(tco.monthlyInstallmentCents),
                  ),
                  _SpecRow(
                    'Balloon Residual (${_balloonPct.toStringAsFixed(0)}%)',
                    formatZarFromCents(tco.balloonResidualCents),
                  ),
                  _SpecRow(
                    'Est. Monthly Fuel ($_monthlyKm km)',
                    tco.monthlyFuelCents == null
                        ? notStatedByOem
                        : formatZarFromCents(tco.monthlyFuelCents!),
                  ),
                  _SpecRow(
                    'Total Monthly Budget',
                    formatZarFromCents(tco.totalMonthlyBudgetCents),
                    highlight: true,
                  ),
                  const SizedBox(height: 12),
                  Text('Deposit: ${_depositPct.toStringAsFixed(0)}%'),
                  Slider(
                    value: _depositPct,
                    min: 0,
                    max: 50,
                    divisions: 10,
                    onChanged: (val) => setState(() => _depositPct = val),
                  ),
                  Text('Balloon Residual: ${_balloonPct.toStringAsFixed(0)}%'),
                  Slider(
                    value: _balloonPct,
                    min: 0,
                    max: 40,
                    divisions: 8,
                    onChanged: (val) => setState(() => _balloonPct = val),
                  ),
                  Text(
                    'Interest Rate: ${_interestRatePct.toStringAsFixed(2)}%',
                  ),
                  Slider(
                    value: _interestRatePct,
                    min: 8.0,
                    max: 16.0,
                    divisions: 32,
                    onChanged: (val) => setState(() => _interestRatePct = val),
                  ),
                  Text('Term: $_termMonths months | Distance: $_monthlyKm km/mo'),
                  Slider(
                    value: _monthlyKm.toDouble(),
                    min: 500,
                    max: 4000,
                    divisions: 14,
                    onChanged: (val) =>
                        setState(() => _monthlyKm = val.round()),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _SpecRow extends StatelessWidget {
  const _SpecRow(this.label, this.value, {this.highlight = false});

  final String label;
  final String value;
  final bool highlight;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: theme.textTheme.bodyMedium),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.end,
              style: theme.textTheme.bodyMedium?.copyWith(
                fontWeight: highlight ? FontWeight.w800 : FontWeight.w600,
                color: highlight ? theme.colorScheme.primary : null,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
