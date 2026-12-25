import 'package:flutter/material.dart';
import '../config/app_config.dart';
import '../services/api_service.dart';
import '../widgets/app_widgets.dart';
import 'admin_screen.dart';
import 'messages_screen.dart';
import 'notifications_screen.dart';
import 'publish_book_screen.dart';

class ProfileScreen extends StatelessWidget {
  final VoidCallback onLogout;
  const ProfileScreen({super.key, required this.onLogout});

  Future<void> _editServer(BuildContext context) async {
    final controller = TextEditingController(text: ApiService.instance.baseUrl);
    final value = await showDialog<String>(context: context, builder: (context) => AlertDialog(title: const Text('Backend connection'), content: TextField(controller: controller, decoration: const InputDecoration(labelText: 'API base URL')), actions: [TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')), FilledButton(onPressed: () => Navigator.pop(context, controller.text), child: const Text('Save'))]));
    if (value != null) { try { await ApiService.instance.saveBaseUrl(value); if (context.mounted) showMessage(context, 'Backend address saved.'); } catch (e) { if (context.mounted) showMessage(context, e.toString()); } }
    controller.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final user = ApiService.instance.currentUser ?? {};
    final role = '${user['role'] ?? 'READER'}';
    final name = '${user['name'] ?? 'Book Club member'}';
    final email = '${user['email'] ?? ''}';
    final initials = name.trim().isEmpty ? 'B' : name.trim().substring(0, 1).toUpperCase();
    return SafeArea(child: ListView(padding: const EdgeInsets.fromLTRB(20, 20, 20, 30), children: [
      const Text('Your space', style: TextStyle(fontSize: 27, fontWeight: FontWeight.w800, color: ink)),
      const SizedBox(height: 18),
      SectionCard(child: Row(children: [CircleAvatar(radius: 30, backgroundColor: const Color(0xFFF1E5DC), child: Text(initials, style: const TextStyle(color: rust, fontWeight: FontWeight.w800, fontSize: 23))), const SizedBox(width: 14), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(name, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 18, color: ink)), const SizedBox(height: 4), Text(email, style: const TextStyle(color: muted, fontSize: 12)), const SizedBox(height: 7), Container(padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4), decoration: BoxDecoration(color: const Color(0xFFF1E5DC), borderRadius: BorderRadius.circular(20)), child: Text(role, style: const TextStyle(color: rust, fontWeight: FontWeight.w800, fontSize: 10, letterSpacing: .8)))]))])),
      const SizedBox(height: 20),
      const Text('ACCOUNT', style: TextStyle(color: muted, fontSize: 10, letterSpacing: 1.4, fontWeight: FontWeight.w800)),
      const SizedBox(height: 8),
      _option(context, Icons.notifications_none, 'Notifications', 'See recent activity and updates', () => Navigator.push(context, MaterialPageRoute(builder: (_) => const NotificationsScreen()))),
      _option(context, Icons.chat_bubble_outline, 'Messages', 'Start a conversation with a member', () => Navigator.push(context, MaterialPageRoute(builder: (_) => const MessagesScreen()))),
      if (role == 'AUTHOR') _option(context, Icons.publish_outlined, 'Publish a book', 'Share a new book with the community', () => Navigator.push(context, MaterialPageRoute(builder: (_) => const PublishBookScreen()))),
      _option(context, Icons.dns_outlined, 'Backend connection', 'Change the Spring Boot server address', () => _editServer(context)),
      _option(context, Icons.info_outline, 'About Book Club', 'Mobile app connected to the shared platform', () => showAboutDialog(context: context, applicationName: AppConfig.appName, applicationVersion: '1.0.0', children: const [Text('Flutter mobile client for the existing Book Club Spring Boot API and PostgreSQL database.') ])),
      if (role == 'ADMIN') ...[
        const SizedBox(height: 18),
        const Text('ADMINISTRATION', style: TextStyle(color: muted, fontSize: 10, letterSpacing: 1.4, fontWeight: FontWeight.w800)),
        const SizedBox(height: 8),
        _option(context, Icons.admin_panel_settings_outlined, 'Admin tools', 'Manage users, administrator access and settings', () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AdminScreen()))),
      ],
      const SizedBox(height: 24),
      OutlinedButton.icon(onPressed: onLogout, icon: const Icon(Icons.logout), label: const Text('Sign out'), style: OutlinedButton.styleFrom(foregroundColor: const Color(0xFF9A4F42), padding: const EdgeInsets.symmetric(vertical: 14), side: const BorderSide(color: Color(0xFFE6D4CC)))),
    ]));
  }

  Widget _option(BuildContext context, IconData icon, String title, String subtitle, VoidCallback onTap) => Padding(padding: const EdgeInsets.only(bottom: 8), child: SectionCard(padding: EdgeInsets.zero, child: ListTile(onTap: onTap, leading: Icon(icon, color: rust), title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700, color: ink)), subtitle: Text(subtitle, style: const TextStyle(fontSize: 11, color: muted)), trailing: const Icon(Icons.chevron_right, color: muted))));
}
