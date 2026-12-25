import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../widgets/app_widgets.dart';

class MessagesScreen extends StatefulWidget {
  const MessagesScreen({super.key});
  @override
  State<MessagesScreen> createState() => _MessagesScreenState();
}

class _MessagesScreenState extends State<MessagesScreen> {
  List<dynamic> _users = [];
  bool _loading = true;
  @override
  void initState() { super.initState(); _load(); }
  Future<void> _load() async {
    setState(() => _loading = true);
    try { _users = await ApiService.instance.get('/users') as List; }
    catch (e) { if (mounted) showMessage(context, e.toString()); }
    if (mounted) setState(() => _loading = false);
  }
  @override
  Widget build(BuildContext context) {
    final myEmail = '${ApiService.instance.currentUser?['email'] ?? ''}'.toLowerCase();
    final others = _users.where((u) => '${(u as Map)['email']}'.toLowerCase() != myEmail && (u['active'] == true) && (u['blocked'] != true)).toList();
    return Scaffold(appBar: AppBar(title: const Text('Messages')), body: _loading ? const LoadingView() : others.isEmpty ? const EmptyView(title: 'No contacts available', subtitle: 'Other active Book Club members will appear here.', icon: Icons.chat_bubble_outline) : RefreshIndicator(onRefresh: _load, child: ListView.builder(padding: const EdgeInsets.all(16), itemCount: others.length, itemBuilder: (context, i) {
      final u = Map<String, dynamic>.from(others[i] as Map);
      return Padding(padding: const EdgeInsets.only(bottom: 8), child: SectionCard(padding: EdgeInsets.zero, child: ListTile(leading: CircleAvatar(backgroundColor: const Color(0xFFF1E5DC), child: Text('${u['name'] ?? 'B'}'.substring(0, 1).toUpperCase(), style: const TextStyle(color: rust, fontWeight: FontWeight.w800))), title: Text('${u['name'] ?? 'Member'}', style: const TextStyle(fontWeight: FontWeight.w800)), subtitle: Text('${u['role'] ?? 'READER'}', style: const TextStyle(color: muted, fontSize: 11)), trailing: const Icon(Icons.chevron_right), onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => ConversationScreen(user: u))))));
    })));
  }
}

class ConversationScreen extends StatefulWidget {
  final Map<String, dynamic> user;
  const ConversationScreen({super.key, required this.user});
  @override
  State<ConversationScreen> createState() => _ConversationScreenState();
}

class _ConversationScreenState extends State<ConversationScreen> {
  final _text = TextEditingController();
  List<dynamic> _messages = [];
  bool _loading = true;
  @override
  void initState() { super.initState(); _load(); }
  @override
  void dispose() { _text.dispose(); super.dispose(); }
  Future<void> _load() async {
    try { _messages = await ApiService.instance.get('/messages/conversation/${widget.user['id']}') as List; }
    catch (e) { if (mounted) showMessage(context, e.toString()); }
    if (mounted) setState(() => _loading = false);
  }
  Future<void> _send() async {
    final content = _text.text.trim();
    if (content.isEmpty) return;
    try { await ApiService.instance.post('/messages/${widget.user['id']}', {'content': content}); _text.clear(); await _load(); }
    catch (e) { if (mounted) showMessage(context, e.toString()); }
  }
  @override
  Widget build(BuildContext context) {
    final myId = '${ApiService.instance.currentUser?['id']}';
    return Scaffold(appBar: AppBar(title: Text('${widget.user['name'] ?? 'Conversation'}')), body: Column(children: [
      Expanded(child: _loading ? const LoadingView() : _messages.isEmpty ? const EmptyView(title: 'Say hello', subtitle: 'Start a conversation with this member.', icon: Icons.chat_bubble_outline) : ListView.builder(reverse: false, padding: const EdgeInsets.all(14), itemCount: _messages.length, itemBuilder: (context, i) {
        final m = Map<String, dynamic>.from(_messages[i] as Map);
        final mine = '${m['senderId']}' == myId;
        return Align(alignment: mine ? Alignment.centerRight : Alignment.centerLeft, child: Container(margin: const EdgeInsets.only(bottom: 8), padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10), constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * .78), decoration: BoxDecoration(color: mine ? ink : Colors.white, borderRadius: BorderRadius.circular(15)), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('${m['content'] ?? ''}', style: TextStyle(color: mine ? Colors.white : ink, height: 1.35)), const SizedBox(height: 4), Text('${m['sentAt'] ?? ''}', style: TextStyle(color: mine ? Colors.white70 : muted, fontSize: 9))])));
      })),
      SafeArea(top: false, child: Padding(padding: const EdgeInsets.fromLTRB(12, 8, 12, 12), child: Row(children: [Expanded(child: TextField(controller: _text, minLines: 1, maxLines: 4, decoration: const InputDecoration(hintText: 'Write a message...'))), const SizedBox(width: 8), IconButton.filled(onPressed: _send, style: IconButton.styleFrom(backgroundColor: ink, foregroundColor: Colors.white), icon: const Icon(Icons.send))]))),
    ]));
  }
}
