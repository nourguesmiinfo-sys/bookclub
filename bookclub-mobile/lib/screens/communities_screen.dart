import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../widgets/app_widgets.dart';
import 'community_posts_screen.dart';

class CommunitiesScreen extends StatefulWidget {
  const CommunitiesScreen({super.key});
  @override
  State<CommunitiesScreen> createState() => _CommunitiesScreenState();
}

class _CommunitiesScreenState extends State<CommunitiesScreen> {
  List<dynamic> _items = [];
  bool _loading = true;
  String? _error;
  @override
  void initState() { super.initState(); _load(); }
  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try { _items = await ApiService.instance.get('/communities') as List; }
    catch (e) { _error = e.toString(); }
    if (mounted) setState(() => _loading = false);
  }
  Future<void> _toggle(Map<String, dynamic> item) async {
    final joined = item['joined'] == true;
    try {
      if (joined) { await ApiService.instance.delete('/communities/${item['id']}/leave'); }
      else { await ApiService.instance.post('/communities/${item['id']}/join'); }
      await _load();
      if (mounted) showMessage(context, joined ? 'You left the community.' : 'Welcome to the community!');
    } catch (e) { if (mounted) showMessage(context, e.toString()); }
  }
  @override
  Widget build(BuildContext context) => SafeArea(child: RefreshIndicator(onRefresh: _load, child: ListView(padding: const EdgeInsets.only(bottom: 26), children: [
    const PageHeading(title: 'Communities', subtitle: 'Find your people, share ideas and start conversations.'),
    if (_loading) const SizedBox(height: 280, child: LoadingView())
    else if (_error != null) Padding(padding: const EdgeInsets.all(20), child: EmptyView(title: 'Communities unavailable', subtitle: _error!, icon: Icons.cloud_off_outlined))
    else if (_items.isEmpty) const SizedBox(height: 280, child: EmptyView(title: 'No communities yet', subtitle: 'Come back soon to discover reading circles.', icon: Icons.forum_outlined))
    else ..._items.map((raw) {
      final item = Map<String, dynamic>.from(raw as Map);
      final joined = item['joined'] == true;
      return Padding(padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 7), child: SectionCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [Container(width: 48, height: 48, decoration: BoxDecoration(color: const Color(0xFFF1E5DC), borderRadius: BorderRadius.circular(14)), child: const Icon(Icons.forum_outlined, color: rust, size: 24)), const SizedBox(width: 12), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('${item['name'] ?? 'Community'}', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: ink)), Text('${item['category'] ?? 'Reading'} · ${item['memberCount'] ?? 0} members', style: const TextStyle(color: muted, fontSize: 12))]))]),
        if ('${item['description'] ?? ''}'.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 12), child: Text('${item['description']}', style: const TextStyle(color: muted, height: 1.4))),
        const SizedBox(height: 13),
        Row(children: [Expanded(child: OutlinedButton.icon(onPressed: joined ? () => Navigator.push(context, MaterialPageRoute(builder: (_) => CommunityPostsScreen(communityId: item['id'] as int, communityName: '${item['name']}'))) : null, icon: const Icon(Icons.forum, size: 17), label: const Text('Discussions'))), const SizedBox(width: 9), Expanded(child: FilledButton(onPressed: () => _toggle(item), style: FilledButton.styleFrom(backgroundColor: joined ? const Color(0xFFEDE8E1) : ink, foregroundColor: joined ? ink : Colors.white), child: Text(joined ? 'Leave' : 'Join')))]),
      ])));
    }),
  ])));
}
