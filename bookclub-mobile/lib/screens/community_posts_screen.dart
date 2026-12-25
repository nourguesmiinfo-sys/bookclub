import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../widgets/app_widgets.dart';

class CommunityPostsScreen extends StatefulWidget {
  final int communityId;
  final String communityName;
  const CommunityPostsScreen({super.key, required this.communityId, required this.communityName});
  @override
  State<CommunityPostsScreen> createState() => _CommunityPostsScreenState();
}

class _CommunityPostsScreenState extends State<CommunityPostsScreen> {
  List<dynamic> _posts = [];
  bool _loading = true;
  final _composer = TextEditingController();
  @override
  void initState() { super.initState(); _load(); }
  @override
  void dispose() { _composer.dispose(); super.dispose(); }
  Future<void> _load() async {
    setState(() => _loading = true);
    try { _posts = await ApiService.instance.get('/posts/communities/${widget.communityId}') as List; }
    catch (e) { if (mounted) showMessage(context, e.toString()); }
    if (mounted) setState(() => _loading = false);
  }
  Future<void> _publish() async {
    if (_composer.text.trim().isEmpty) return;
    try { await ApiService.instance.post('/posts/communities/${widget.communityId}', {'content': _composer.text.trim()}); _composer.clear(); await _load(); }
    catch (e) { if (mounted) showMessage(context, e.toString()); }
  }
  @override
  Widget build(BuildContext context) => Scaffold(appBar: AppBar(title: Text(widget.communityName)), body: Column(children: [
    Expanded(child: _loading ? const LoadingView() : _posts.isEmpty ? const EmptyView(title: 'Start the conversation', subtitle: 'Share the first thought with this community.', icon: Icons.forum_outlined) : RefreshIndicator(onRefresh: _load, child: ListView.builder(padding: const EdgeInsets.all(16), itemCount: _posts.length, itemBuilder: (context, i) { final p = Map<String, dynamic>.from(_posts[i] as Map); return Padding(padding: const EdgeInsets.only(bottom: 10), child: SectionCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('${p['authorName'] ?? 'Reader'}', style: const TextStyle(fontWeight: FontWeight.w800, color: ink)), const SizedBox(height: 7), Text('${p['content'] ?? ''}', style: const TextStyle(height: 1.45)), const SizedBox(height: 9), Text('${p['createdAt'] ?? ''}', style: const TextStyle(color: muted, fontSize: 10))]))); }))),
    SafeArea(top: false, child: Padding(padding: const EdgeInsets.fromLTRB(14, 8, 14, 12), child: Row(children: [Expanded(child: TextField(controller: _composer, minLines: 1, maxLines: 4, decoration: const InputDecoration(hintText: 'Share something with the community...'))), const SizedBox(width: 8), IconButton.filled(onPressed: _publish, style: IconButton.styleFrom(backgroundColor: ink, foregroundColor: Colors.white), icon: const Icon(Icons.send))]))),
  ]));
}
