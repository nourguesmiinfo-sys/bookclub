import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../widgets/app_widgets.dart';

class ClubsScreen extends StatefulWidget {
  const ClubsScreen({super.key});
  @override
  State<ClubsScreen> createState() => _ClubsScreenState();
}

class _ClubsScreenState extends State<ClubsScreen> {
  List<dynamic> _clubs = [];
  bool _loading = true;
  String? _error;
  @override
  void initState() { super.initState(); _load(); }
  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try { _clubs = await ApiService.instance.get('/book-clubs') as List; }
    catch (e) { _error = e.toString(); }
    if (mounted) setState(() => _loading = false);
  }
  Future<void> _toggle(Map<String, dynamic> club) async {
    final joined = club['joined'] == true;
    try {
      if (joined) { await ApiService.instance.delete('/book-clubs/${club['id']}/leave'); }
      else { await ApiService.instance.post('/book-clubs/${club['id']}/join'); }
      await _load();
      if (mounted) showMessage(context, joined ? 'You left the book club.' : 'You joined the book club!');
    } catch (e) { if (mounted) showMessage(context, e.toString()); }
  }
  @override
  Widget build(BuildContext context) => SafeArea(child: RefreshIndicator(onRefresh: _load, child: ListView(padding: const EdgeInsets.only(bottom: 28), children: [
    const PageHeading(title: 'Book Clubs', subtitle: 'Read together. Exchange perspectives. Build a habit.'),
    if (_loading) const SizedBox(height: 280, child: LoadingView())
    else if (_error != null) Padding(padding: const EdgeInsets.all(20), child: EmptyView(title: 'Book clubs unavailable', subtitle: _error!, icon: Icons.cloud_off_outlined))
    else if (_clubs.isEmpty) const SizedBox(height: 280, child: EmptyView(title: 'No book clubs yet', subtitle: 'New reading groups will appear here.', icon: Icons.groups_outlined))
    else ..._clubs.map((raw) {
      final club = Map<String, dynamic>.from(raw as Map);
      final joined = club['joined'] == true;
      return Padding(padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 7), child: SectionCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [Container(width: 48, height: 48, decoration: BoxDecoration(color: const Color(0xFFF1E5DC), borderRadius: BorderRadius.circular(14)), child: const Icon(Icons.groups_2_outlined, color: rust, size: 25)), const SizedBox(width: 12), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('${club['name'] ?? 'Book club'}', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: ink)), Text('${club['category'] ?? 'Reading'} · ${club['memberCount'] ?? 0} members', style: const TextStyle(color: muted, fontSize: 12))]))]),
        if ('${club['description'] ?? ''}'.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 12), child: Text('${club['description']}', style: const TextStyle(color: muted, height: 1.4))),
        const SizedBox(height: 13),
        SizedBox(width: double.infinity, child: FilledButton.icon(onPressed: () => _toggle(club), icon: Icon(joined ? Icons.check_circle_outline : Icons.add), label: Text(joined ? 'Joined · Leave club' : 'Join this club'), style: FilledButton.styleFrom(backgroundColor: joined ? const Color(0xFFEDE8E1) : ink, foregroundColor: joined ? ink : Colors.white))),
      ])));
    }),
  ])));
}
