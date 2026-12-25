import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../widgets/app_widgets.dart';

class AdminScreen extends StatefulWidget {
  const AdminScreen({super.key});
  @override
  State<AdminScreen> createState() => _AdminScreenState();
}

class _AdminScreenState extends State<AdminScreen> with SingleTickerProviderStateMixin {
  late final TabController _tabs = TabController(length: 4, vsync: this);
  List<dynamic> _users = [];
  List<dynamic> _admins = [];
  List<dynamic> _reports = [];
  bool _loading = true;
  bool _savingSettings = false;
  final _platformName = TextEditingController();
  final _description = TextEditingController();
  bool _allowRegistrations = true;

  @override
  void initState() { super.initState(); _loadAll(); }
  @override
  void dispose() { _tabs.dispose(); _platformName.dispose(); _description.dispose(); super.dispose(); }

  Future<void> _loadAll() async {
    setState(() => _loading = true);
    try {
      final results = await Future.wait([
        ApiService.instance.get('/users'),
        ApiService.instance.get('/admin/management'),
        ApiService.instance.get('/admin/settings'),
        ApiService.instance.get('/reports'),
      ]);
      _users = results[0] as List;
      _admins = results[1] as List;
      final settings = Map<String, dynamic>.from(results[2] as Map);
      _reports = results[3] as List;
      _platformName.text = '${settings['platformName'] ?? 'Book Club'}';
      _description.text = '${settings['description'] ?? ''}';
      _allowRegistrations = settings['allowRegistrations'] == true;
    } catch (e) { if (mounted) showMessage(context, e.toString()); }
    if (mounted) setState(() => _loading = false);
  }

  Future<void> _action(String path, {String? confirmation, String? success}) async {
    if (confirmation != null) {
      final yes = await showDialog<bool>(context: context, builder: (context) => AlertDialog(title: const Text('Confirm action'), content: Text(confirmation), actions: [TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Cancel')), FilledButton(onPressed: () => Navigator.pop(context, true), child: const Text('Continue'))]));
      if (yes != true) return;
    }
    try { await ApiService.instance.put(path); await _loadAll(); if (mounted && success != null) showMessage(context, success); }
    catch (e) { if (mounted) showMessage(context, e.toString()); }
  }

  Future<void> _saveSettings() async {
    setState(() => _savingSettings = true);
    try {
      await ApiService.instance.put('/admin/settings', {'platformName': _platformName.text.trim(), 'description': _description.text.trim(), 'allowRegistrations': _allowRegistrations});
      if (mounted) showMessage(context, 'Platform settings saved.');
    } catch (e) { if (mounted) showMessage(context, e.toString()); }
    if (mounted) setState(() => _savingSettings = false);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Admin tools'), bottom: TabBar(isScrollable: true, controller: _tabs, labelColor: ink, indicatorColor: rust, tabs: const [Tab(text: 'Users'), Tab(text: 'Admins'), Tab(text: 'Reports'), Tab(text: 'Settings')])),
    body: _loading ? const LoadingView() : TabBarView(controller: _tabs, children: [_usersTab(), _adminsTab(), _reportsTab(), _settingsTab()]),
  );

  Widget _usersTab() {
    final currentEmail = '${ApiService.instance.currentUser?['email'] ?? ''}'.toLowerCase();
    final visible = _users.where((raw) => '${(raw as Map)['email']}'.toLowerCase() != currentEmail && raw['role'] != 'ADMIN').toList();
    return RefreshIndicator(onRefresh: _loadAll, child: ListView(padding: const EdgeInsets.all(16), children: [
      const Text('User management', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800, color: ink)),
      const SizedBox(height: 5), const Text('Activate, deactivate, block or unblock member accounts.', style: TextStyle(color: muted, fontSize: 12)),
      const SizedBox(height: 14),
      if (visible.isEmpty) const EmptyView(title: 'No other users', subtitle: 'Registered members will appear here.'),
      ...visible.map((raw) {
        final u = Map<String, dynamic>.from(raw as Map);
        final blocked = u['blocked'] == true;
        final active = u['active'] == true;
        final id = u['id'];
        return Padding(padding: const EdgeInsets.only(bottom: 9), child: SectionCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('${u['name'] ?? 'Member'}', style: const TextStyle(fontWeight: FontWeight.w800, color: ink)),
          const SizedBox(height: 3), Text('${u['email'] ?? ''} · ${u['role'] ?? 'READER'}', style: const TextStyle(color: muted, fontSize: 11)),
          const SizedBox(height: 9), Wrap(spacing: 7, runSpacing: 6, children: [
            _statusChip(blocked ? 'Blocked' : active ? 'Active' : 'Inactive', blocked ? const Color(0xFFFCE8E6) : active ? const Color(0xFFE7F4EA) : const Color(0xFFF1E5DC)),
            OutlinedButton(onPressed: () => _action('/users/$id/${blocked ? 'unblock' : 'block'}', confirmation: '${blocked ? 'Unblock' : 'Block'} ${u['name']}?', success: 'Account status updated.'), child: Text(blocked ? 'Unblock' : 'Block')),
            OutlinedButton(onPressed: () => _action('/users/$id/${active ? 'deactivate' : 'activate'}', confirmation: '${active ? 'Deactivate' : 'Activate'} ${u['name']}?', success: 'Account status updated.'), child: Text(active ? 'Deactivate' : 'Activate')),
          ]),
        ])));
      }),
    ]));
  }

  Widget _adminsTab() => RefreshIndicator(onRefresh: _loadAll, child: ListView(padding: const EdgeInsets.all(16), children: [
    const Text('Administrator access', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800, color: ink)),
    const SizedBox(height: 5), const Text('Promote eligible members or revoke an administrator role.', style: TextStyle(color: muted, fontSize: 12)),
    const SizedBox(height: 14),
    const Text('CURRENT ADMINISTRATORS', style: TextStyle(fontSize: 10, letterSpacing: 1.2, color: rust, fontWeight: FontWeight.w800)),
    const SizedBox(height: 8),
    ..._admins.map((raw) { final a = Map<String, dynamic>.from(raw as Map); final self = '${a['email']}'.toLowerCase() == '${ApiService.instance.currentUser?['email']}'.toLowerCase(); return Padding(padding: const EdgeInsets.only(bottom: 8), child: SectionCard(child: Row(children: [const CircleAvatar(backgroundColor: Color(0xFFF1E5DC), child: Icon(Icons.admin_panel_settings, color: rust)), const SizedBox(width: 10), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('${a['name']}', style: const TextStyle(fontWeight: FontWeight.w800)), Text('${a['email']}', style: const TextStyle(color: muted, fontSize: 11))])), if (!self) TextButton(onPressed: () => _action('/admin/management/${a['id']}/revoke', confirmation: 'Revoke administrator access for ${a['name']}?', success: 'Administrator access revoked.'), child: const Text('Revoke')) else const Chip(label: Text('You'))]))); }),
    const SizedBox(height: 16),
    const Text('ELIGIBLE MEMBERS', style: TextStyle(fontSize: 10, letterSpacing: 1.2, color: rust, fontWeight: FontWeight.w800)),
    const SizedBox(height: 8),
    ..._users.where((raw) { final u = raw as Map; return u['role'] != 'ADMIN' && u['active'] == true && u['blocked'] != true; }).map((raw) { final u = Map<String, dynamic>.from(raw as Map); return Padding(padding: const EdgeInsets.only(bottom: 8), child: SectionCard(child: Row(children: [const CircleAvatar(backgroundColor: Color(0xFFE7F4EA), child: Icon(Icons.person_add_alt_1, color: Color(0xFF32814D))), const SizedBox(width: 10), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('${u['name']}', style: const TextStyle(fontWeight: FontWeight.w800)), Text('${u['email']} · ${u['role']}', style: const TextStyle(color: muted, fontSize: 11))])), TextButton(onPressed: () => _action('/admin/management/${u['id']}/promote', confirmation: 'Promote ${u['name']} to administrator?', success: 'User promoted to administrator.'), child: const Text('Promote'))]))); }),
  ]));


  Widget _reportsTab() => RefreshIndicator(onRefresh: _loadAll, child: ListView(padding: const EdgeInsets.all(16), children: [
    const Text('Content reports', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800, color: ink)),
    const SizedBox(height: 5), const Text('Review reports submitted by Book Club members.', style: TextStyle(color: muted, fontSize: 12)),
    const SizedBox(height: 14),
    if (_reports.isEmpty) const EmptyView(title: 'No reports', subtitle: 'There are no reported posts or comments.', icon: Icons.verified_outlined),
    ..._reports.map((raw) {
      final report = Map<String, dynamic>.from(raw as Map);
      final id = report['id'];
      final status = '${report['status'] ?? 'PENDING'}';
      return Padding(padding: const EdgeInsets.only(bottom: 9), child: SectionCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [Expanded(child: Text('${report['reason'] ?? 'Report'}', style: const TextStyle(fontWeight: FontWeight.w800, color: ink))), _statusChip(status, status == 'RESOLVED' ? const Color(0xFFE7F4EA) : const Color(0xFFF1E5DC))]),
        const SizedBox(height: 5),
        Text('${report['reportedType'] ?? 'CONTENT'} · ${report['reporterName'] ?? 'Member'}', style: const TextStyle(color: muted, fontSize: 11)),
        const SizedBox(height: 8),
        Text('${report['reportedContent'] ?? ''}', maxLines: 4, overflow: TextOverflow.ellipsis, style: const TextStyle(height: 1.4)),
        if ('${report['description'] ?? ''}'.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 6), child: Text('Details: ${report['description']}', style: const TextStyle(color: muted, fontSize: 11))),
        const SizedBox(height: 10),
        DropdownButtonFormField<String>(value: status, decoration: const InputDecoration(labelText: 'Report status', isDense: true), items: const [DropdownMenuItem(value: 'PENDING', child: Text('Pending')), DropdownMenuItem(value: 'REVIEWED', child: Text('Reviewed')), DropdownMenuItem(value: 'RESOLVED', child: Text('Resolved')), DropdownMenuItem(value: 'REJECTED', child: Text('Rejected'))], onChanged: (value) async { if (value == null || value == status) return; try { await ApiService.instance.put('/reports/$id/status', {'status': value}); await _loadAll(); } catch (e) { if (mounted) showMessage(context, e.toString()); } }),
        const SizedBox(height: 6),
        Align(alignment: Alignment.centerRight, child: TextButton.icon(onPressed: () => _deleteReportedContent(id), icon: const Icon(Icons.delete_outline, color: Color(0xFF9A4F42)), label: const Text('Remove reported content', style: TextStyle(color: Color(0xFF9A4F42))))),
      ])));
    }),
  ]));

  Future<void> _deleteReportedContent(dynamic id) async {
    final yes = await showDialog<bool>(context: context, builder: (context) => AlertDialog(title: const Text('Remove reported content?'), content: const Text('This permanently deletes the reported post or comment from the shared platform.'), actions: [TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Cancel')), FilledButton(onPressed: () => Navigator.pop(context, true), child: const Text('Delete content'))]));
    if (yes != true) return;
    try { await ApiService.instance.delete('/reports/$id/content'); await _loadAll(); if (mounted) showMessage(context, 'Reported content removed.'); }
    catch (e) { if (mounted) showMessage(context, e.toString()); }
  }

  Widget _settingsTab() => ListView(padding: const EdgeInsets.all(18), children: [
    const Text('Platform settings', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800, color: ink)),
    const SizedBox(height: 6), const Text('These settings are shared with the web application.', style: TextStyle(color: muted, fontSize: 12)),
    const SizedBox(height: 18),
    TextField(controller: _platformName, decoration: const InputDecoration(labelText: 'Platform name')),
    const SizedBox(height: 12),
    TextField(controller: _description, minLines: 3, maxLines: 5, decoration: const InputDecoration(labelText: 'Description')),
    const SizedBox(height: 12),
    SectionCard(child: SwitchListTile(contentPadding: EdgeInsets.zero, value: _allowRegistrations, activeColor: rust, title: const Text('Allow new registrations', style: TextStyle(fontWeight: FontWeight.w700)), subtitle: const Text('When disabled, new accounts cannot be created.', style: TextStyle(color: muted, fontSize: 11)), onChanged: (v) => setState(() => _allowRegistrations = v))),
    const SizedBox(height: 18),
    FilledButton.icon(onPressed: _savingSettings ? null : _saveSettings, icon: const Icon(Icons.save_outlined), label: Text(_savingSettings ? 'Saving...' : 'Save settings')),
  ]);

  Widget _statusChip(String label, Color color) => Container(padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 6), decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(20)), child: Text(label, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700)));
}
