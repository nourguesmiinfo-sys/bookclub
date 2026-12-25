import 'package:flutter/material.dart';
import '../models/book.dart';
import '../services/api_service.dart';
import '../widgets/app_widgets.dart';

class BookDetailScreen extends StatefulWidget {
  final Book book;
  const BookDetailScreen({super.key, required this.book});
  @override
  State<BookDetailScreen> createState() => _BookDetailScreenState();
}

class _BookDetailScreenState extends State<BookDetailScreen> {
  bool _favorite = false;
  bool _busy = false;
  String _progress = 'NOT_STARTED';
  List<dynamic> _reviews = [];
  final _reviewText = TextEditingController();
  int _rating = 5;

  @override
  void initState() { super.initState(); _load(); }
  @override
  void dispose() { _reviewText.dispose(); super.dispose(); }

  Future<void> _load() async {
    try {
      final favs = await ApiService.instance.get('/favorites') as List;
      _favorite = favs.any((e) => '${e['id']}' == '${widget.book.id}');
    } catch (_) {}
    try {
      _reviews = await ApiService.instance.get('/books/${widget.book.id}/reviews') as List;
    } catch (_) {}
    try {
      final progress = await ApiService.instance.get('/reading-progress/${widget.book.id}');
      if (progress is Map) _progress = '${progress['status'] ?? 'NOT_STARTED'}';
    } catch (_) {
      _progress = 'NOT_STARTED';
    }
    if (mounted) setState(() {});
  }

  Future<void> _toggleFavorite() async {
    setState(() => _busy = true);
    try {
      if (_favorite) { await ApiService.instance.delete('/favorites/${widget.book.id}'); }
      else { await ApiService.instance.post('/favorites/${widget.book.id}'); }
      setState(() => _favorite = !_favorite);
      if (mounted) showMessage(context, _favorite ? 'Added to your library.' : 'Removed from your library.');
    } catch (e) { if (mounted) showMessage(context, e.toString()); }
    finally { if (mounted) setState(() => _busy = false); }
  }

  Future<void> _updateProgress(String value) async {
    try {
      await ApiService.instance.put('/reading-progress/${widget.book.id}', {'status': value});
      setState(() => _progress = value);
      if (mounted) showMessage(context, 'Reading progress updated.');
    } catch (e) { if (mounted) showMessage(context, e.toString()); }
  }

  Future<void> _submitReview() async {
    if (_reviewText.text.trim().isEmpty) { showMessage(context, 'Write a short review first.'); return; }
    try {
      await ApiService.instance.post('/books/${widget.book.id}/reviews', {'rating': _rating, 'comment': _reviewText.text.trim()});
      _reviewText.clear();
      await _load();
      if (mounted) showMessage(context, 'Your review has been published.');
    } catch (e) { if (mounted) showMessage(context, e.toString()); }
  }

  @override
  Widget build(BuildContext context) {
    final book = widget.book;
    return Scaffold(appBar: AppBar(title: const Text('Book details')), body: ListView(padding: const EdgeInsets.fromLTRB(20, 8, 20, 30), children: [
      Center(child: CoverImage(url: book.coverUrl, width: 170, height: 238)),
      const SizedBox(height: 20),
      Center(child: Text(book.title, textAlign: TextAlign.center, style: const TextStyle(fontSize: 25, height: 1.15, fontWeight: FontWeight.w800, color: ink))),
      const SizedBox(height: 7),
      Center(child: Text('by ${book.author}', style: const TextStyle(color: muted, fontSize: 14))),
      const SizedBox(height: 12),
      Center(child: Wrap(spacing: 8, children: [if (book.genre.isNotEmpty) Chip(label: Text(book.genre)), if (book.readingTime.isNotEmpty) Chip(avatar: const Icon(Icons.schedule, size: 16), label: Text(book.readingTime))])),
      const SizedBox(height: 16),
      Row(children: [Expanded(child: FilledButton.icon(onPressed: _busy ? null : _toggleFavorite, icon: Icon(_favorite ? Icons.bookmark_added : Icons.bookmark_add_outlined), label: Text(_favorite ? 'In my library' : 'Add to library')))]),
      const SizedBox(height: 18),
      const Text('Your reading progress', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: ink)),
      const SizedBox(height: 8),
      DropdownButtonFormField<String>(value: _progress, decoration: const InputDecoration(prefixIcon: Icon(Icons.auto_stories_outlined)), items: const [DropdownMenuItem(value: 'NOT_STARTED', child: Text('Not started')), DropdownMenuItem(value: 'READING', child: Text('Currently reading')), DropdownMenuItem(value: 'COMPLETED', child: Text('Completed'))], onChanged: (v) { if (v != null) _updateProgress(v); }),
      const SizedBox(height: 22),
      const Text('About this book', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: ink)),
      const SizedBox(height: 8),
      Text(book.description.isEmpty ? 'No description available.' : book.description, style: const TextStyle(color: muted, height: 1.55)),
      const SizedBox(height: 24),
      const Text('Reader reviews', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800, color: ink)),
      const SizedBox(height: 12),
      SectionCard(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Share your thoughts', style: TextStyle(fontWeight: FontWeight.w700)),
        const SizedBox(height: 8),
        Row(children: List.generate(5, (i) => IconButton(onPressed: () => setState(() => _rating = i + 1), padding: EdgeInsets.zero, constraints: const BoxConstraints(), icon: Icon(i < _rating ? Icons.star : Icons.star_border, color: rust)))),
        const SizedBox(height: 8),
        TextField(controller: _reviewText, maxLines: 3, decoration: const InputDecoration(hintText: 'What did you think of this book?')),
        const SizedBox(height: 10),
        Align(alignment: Alignment.centerRight, child: FilledButton(onPressed: _submitReview, child: const Text('Publish review'))),
      ])),
      const SizedBox(height: 12),
      if (_reviews.isEmpty)
        const Text('No reviews yet. Be the first to share one.', style: TextStyle(color: muted))
      else
        ..._reviews.map((raw) {
          final review = Map<String, dynamic>.from(raw as Map);
          final rating = (review['rating'] as num?)?.toInt() ?? 0;
          final comment = '${review['comment'] ?? ''}';
          return Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: SectionCard(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('${review['name'] ?? 'Reader'}', style: const TextStyle(fontWeight: FontWeight.w800)),
                const SizedBox(height: 4),
                Row(children: List.generate(5, (i) => Icon(i < rating ? Icons.star : Icons.star_border, color: rust, size: 16))),
                if (comment.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 7), child: Text(comment, style: const TextStyle(color: muted, height: 1.4))),
              ]),
            ),
          );
        }),
    ]));
  }
}
