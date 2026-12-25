import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../widgets/app_widgets.dart';

class AuthScreen extends StatefulWidget {
  final VoidCallback onAuthenticated;
  const AuthScreen({super.key, required this.onAuthenticated});
  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  final _formKey = GlobalKey<FormState>();
  final _name = TextEditingController();
  final _email = TextEditingController();
  final _password = TextEditingController();
  bool _register = false;
  bool _busy = false;
  bool _hidePassword = true;
  String _role = 'READER';

  @override
  void dispose() {
    _name.dispose(); _email.dispose(); _password.dispose(); super.dispose();
  }

  Future<void> _configureApi() async {
    final controller = TextEditingController(text: ApiService.instance.baseUrl);
    final value = await showDialog<String>(context: context, builder: (context) => AlertDialog(
      title: const Text('Backend address'),
      content: TextField(controller: controller, decoration: const InputDecoration(labelText: 'API base URL', hintText: 'http://10.0.2.2:8080/api')),
      actions: [TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')), FilledButton(onPressed: () => Navigator.pop(context, controller.text), child: const Text('Save'))],
    ));
    if (value != null) {
      try { await ApiService.instance.saveBaseUrl(value); if (mounted) showMessage(context, 'API address saved.'); }
      catch (e) { if (mounted) showMessage(context, e.toString()); }
    }
    controller.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _busy = true);
    try {
      final response = _register
          ? await ApiService.instance.post('/auth/register', {'name': _name.text.trim(), 'email': _email.text.trim(), 'password': _password.text, 'role': _role, 'avatarUrl': ''})
          : await ApiService.instance.post('/auth/login', {'email': _email.text.trim(), 'password': _password.text});
      await ApiService.instance.saveSession(Map<String, dynamic>.from(response as Map));
      if (mounted) widget.onAuthenticated();
    } catch (e) {
      if (mounted) showMessage(context, e.toString());
    } finally { if (mounted) setState(() => _busy = false); }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: paper,
    appBar: AppBar(backgroundColor: paper, actions: [IconButton(tooltip: 'Configure backend', onPressed: _configureApi, icon: const Icon(Icons.settings_ethernet))]),
    body: SafeArea(child: Center(child: SingleChildScrollView(padding: const EdgeInsets.all(24), child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 440), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Container(width: 62, height: 62, decoration: BoxDecoration(color: ink, borderRadius: BorderRadius.circular(20)), child: const Icon(Icons.auto_stories_rounded, color: Colors.white, size: 32)),
      const SizedBox(height: 22),
      const Text('BOOK CLUB', style: TextStyle(letterSpacing: 3.2, fontSize: 12, color: rust, fontWeight: FontWeight.w800)),
      const SizedBox(height: 8),
      Text(_register ? 'Join the reading circle.' : 'A little more room\nfor stories.', style: const TextStyle(fontSize: 31, height: 1.13, fontWeight: FontWeight.w800, color: ink)),
      const SizedBox(height: 10),
      Text(_register ? 'Create an account and discover your next favorite book.' : 'Sign in to explore books, clubs and conversations.', style: const TextStyle(color: muted, height: 1.45)),
      const SizedBox(height: 26),
      SectionCard(child: Form(key: _formKey, child: Column(children: [
        if (_register) ...[
          TextFormField(controller: _name, decoration: const InputDecoration(labelText: 'Full name', prefixIcon: Icon(Icons.person_outline)), validator: (v) => (v == null || v.trim().isEmpty) ? 'Enter your name.' : null),
          const SizedBox(height: 12),
        ],
        TextFormField(controller: _email, keyboardType: TextInputType.emailAddress, decoration: const InputDecoration(labelText: 'Email address', prefixIcon: Icon(Icons.mail_outline)), validator: (v) => (v == null || !v.contains('@')) ? 'Enter a valid email.' : null),
        const SizedBox(height: 12),
        TextFormField(controller: _password, obscureText: _hidePassword, decoration: InputDecoration(labelText: 'Password', prefixIcon: const Icon(Icons.lock_outline), suffixIcon: IconButton(onPressed: () => setState(() => _hidePassword = !_hidePassword), icon: Icon(_hidePassword ? Icons.visibility_outlined : Icons.visibility_off_outlined))), validator: (v) => (v == null || v.length < 8) ? 'Password must contain at least 8 characters.' : null),
        if (_register) ...[
          const SizedBox(height: 12),
          DropdownButtonFormField<String>(value: _role, decoration: const InputDecoration(labelText: 'Account type', prefixIcon: Icon(Icons.badge_outlined)), items: const [DropdownMenuItem(value: 'READER', child: Text('Reader')), DropdownMenuItem(value: 'AUTHOR', child: Text('Author'))], onChanged: (v) => setState(() => _role = v ?? 'READER')),
        ],
        const SizedBox(height: 20),
        SizedBox(width: double.infinity, height: 50, child: FilledButton(onPressed: _busy ? null : _submit, style: FilledButton.styleFrom(backgroundColor: ink), child: _busy ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : Text(_register ? 'Create account' : 'Sign in'))),
      ]))),
      const SizedBox(height: 18),
      Center(child: TextButton(onPressed: _busy ? null : () => setState(() => _register = !_register), child: Text(_register ? 'Already a member? Sign in' : 'New to Book Club? Create an account', style: const TextStyle(color: rust, fontWeight: FontWeight.w700)))),
      const SizedBox(height: 18),
      const Center(child: Text('Your mobile app uses the same Book Club server and database.', textAlign: TextAlign.center, style: TextStyle(color: muted, fontSize: 12))),
    ]))))),
  );
}
