import 'package:flutter/material.dart';
import '../models/vehicle_catalog.dart';
import 'vehicle_detail_tco_screen.dart';

class DirectoryScreen extends StatefulWidget {
  const DirectoryScreen({
    super.key,
    required this.catalog,
    required this.onToggleTheme,
    required this.isDarkMode,
  });

  final VehicleCatalogPayload catalog;
  final VoidCallback onToggleTheme;
  final bool isDarkMode;

  @override
  State<DirectoryScreen> createState() => _DirectoryScreenState();
}

class _DirectoryScreenState extends State<DirectoryScreen> {
  String _searchQuery = '';
  String _selectedBodyStyle = 'All';
  String _selectedPowertrain = 'All';

  List<String> get _bodyStyles {
    final set = <String>{'All'};
    for (final v in widget.catalog.vehicles) {
      set.add(v.bodyStyle);
    }
    return set.toList();
  }

  List<String> get _powertrains {
    final set = <String>{'All'};
    for (final v in widget.catalog.vehicles) {
      set.add(v.powertrainType);
    }
    return set.toList();
  }

  List<VehicleRecord> get _filteredVehicles {
    final q = _searchQuery.trim().toLowerCase();
    return widget.catalog.vehicles.where((v) {
      if (_selectedBodyStyle != 'All' && v.bodyStyle != _selectedBodyStyle) {
        return false;
      }
      if (_selectedPowertrain != 'All' &&
          v.powertrainType != _selectedPowertrain) {
        return false;
      }
      if (q.isEmpty) {
        return true;
      }
      return v.displayName.toLowerCase().contains(q) ||
          v.bodyStyle.toLowerCase().contains(q) ||
          v.fuelType.toLowerCase().contains(q);
    }).toList(growable: false);
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _filteredVehicles;
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('AutoSpec SA'),
            Text(
              'Verified ${widget.catalog.verifiedAt} (${widget.catalog.totalModels} SA Models)',
              style: theme.textTheme.labelSmall,
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Toggle Light/Dark theme',
            onPressed: widget.onToggleTheme,
            icon: Icon(widget.isDarkMode ? Icons.light_mode : Icons.dark_mode),
          ),
        ],
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
            child: TextField(
              key: const Key('directory_search_field'),
              decoration: const InputDecoration(
                prefixIcon: Icon(Icons.search),
                hintText: 'Search brand, model, or fuel type (e.g. Hilux, EV)...',
                border: OutlineInputBorder(),
                isDense: true,
              ),
              onChanged: (value) => setState(() => _searchQuery = value),
            ),
          ),
          SizedBox(
            height: 44,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              children: [
                ..._bodyStyles.map(
                  (style) => Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(style),
                      selected: _selectedBodyStyle == style,
                      onSelected: (_) =>
                          setState(() => _selectedBodyStyle = style),
                    ),
                  ),
                ),
              ],
            ),
          ),
          SizedBox(
            height: 40,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              children: [
                ..._powertrains.map(
                  (pt) => Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: FilterChip(
                      label: Text(pt),
                      selected: _selectedPowertrain == pt,
                      onSelected: (_) =>
                          setState(() => _selectedPowertrain = pt),
                    ),
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Showing ${filtered.length} of ${widget.catalog.totalModels} verified models',
                  style: theme.textTheme.bodySmall,
                ),
                Text(
                  'Built by PyCentric',
                  style: theme.textTheme.labelSmall?.copyWith(
                    color: theme.colorScheme.primary,
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            child: filtered.isEmpty
                ? const Center(
                    child: Text('No verified SA vehicles match your filters.'),
                  )
                : ListView.builder(
                    padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
                    itemCount: filtered.length,
                    itemBuilder: (context, index) {
                      final vehicle = filtered[index];
                      return Card(
                        margin: const EdgeInsets.only(bottom: 12),
                        child: ListTile(
                          contentPadding: const EdgeInsets.all(14),
                          title: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Expanded(
                                child: Text(
                                  vehicle.displayName,
                                  style: theme.textTheme.titleMedium?.copyWith(
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                              ),
                              Text(
                                vehicle.formattedBasePrice,
                                style: theme.textTheme.titleSmall?.copyWith(
                                  color: theme.colorScheme.primary,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ],
                          ),
                          subtitle: Padding(
                            padding: const EdgeInsets.only(top: 6),
                            child: Wrap(
                              spacing: 8,
                              runSpacing: 4,
                              children: [
                                Chip(
                                  visualDensity: VisualDensity.compact,
                                  label: Text(vehicle.bodyStyle),
                                ),
                                Chip(
                                  visualDensity: VisualDensity.compact,
                                  label: Text(
                                    '${vehicle.powerKw} kW / ${vehicle.torqueNm} Nm',
                                  ),
                                ),
                                Chip(
                                  visualDensity: VisualDensity.compact,
                                  label: Text(vehicle.powertrainType),
                                ),
                              ],
                            ),
                          ),
                          trailing: const Icon(Icons.chevron_right),
                          onTap: () {
                            Navigator.of(context).push(
                              MaterialPageRoute<void>(
                                builder: (_) => VehicleDetailTcoScreen(
                                  vehicle: vehicle,
                                ),
                              ),
                            );
                          },
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}
