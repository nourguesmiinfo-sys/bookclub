import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../widgets/app_widgets.dart';

class PublishBookScreen extends StatefulWidget {
  const PublishBookScreen({super.key});
  @override
  State<PublishBookScreen> createState() => _PublishBookScreenState();
}

class _PublishBookScreenState extends State<PublishBookScreen> {
  final _form = GlobalKey<FormState>();
  final _title = TextEditingController();
  final _description = TextEditingController();
  final _genre = TextEditingController();
  final _cover = TextEditingController();
  final _time = TextEditingController();
  bool _busy = false;
  @override
  void dispose() { _title.dispose(); _description.dispose(); _genre.dispose(); _cover.dispose(); _time.dispose(); super.dispose(); }
  Future<void> _publish() async {
    if (!_form.currentState!.validate()) return;
    setState(() => _busy = true);
    try {
      await ApiService.instance.post('/books', {'title': _title.text.trim(), 'description': _description.text.trim(), 'genre': _genre.text.trim(), 'coverUrl': _cover.text.trim(), 'readingTime': _time.text.trim()});
      if (mounted) { showMessage(context, 'Your book has been published.'); Navigator.pop(context); }
    } catch (e) { if (mounted) showMessage(context, e.toString()); }
    if (mounted) setState(() => _busy = false);
  }
  @override
  Widget build(BuildContext context) => Scaffold(appBar: AppBar(title: const Text('Publish a book')), body: Form(key: _form, child: ListView(padding: const EdgeInsets.all(20), children: [
    const Text('Share your work with the community.', style: TextStyle(color: muted)),
    const SizedBox(height: 18),
    TextFormField(controller: _title, decoration: const InputDecoration(labelText: 'Book title'), validator: (v) => v == null || v.trim().isEmpty ? 'Enter a title.' : null),
    const SizedBox(height: 12), TextFormField(controller: _genre, decoration: const InputDecoration(labelText: 'Genre')),
    const SizedBox(height: 12), TextFormField(controller: _description, minLines: 4, maxLines: 6, decoration: const InputDecoration(labelText: 'Description')),
    const SizedBox(height: 12), TextFormField(controller: _cover, decoration: const InputDecoration(labelText: 'Cover image URL (optional)'), keyboardType: TextInputType.url),
    const SizedBox(height: 12), TextFormField(controller: _time, decoration: const InputDecoration(labelText: 'Estimated reading time (e.g. 5h)')),
    const SizedBox(height: 20), FilledButton.icon(onPressed: _busy ? null : _publish, icon: const Icon(Icons.publish), label: Text(_busy ? 'Publishing...' : 'Publish book')),
  ])));
}
