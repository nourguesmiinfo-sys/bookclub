import 'package:flutter/material.dart';
import '../models/book.dart';
import '../services/api_service.dart';
import '../widgets/app_widgets.dart';
import 'book_detail_screen.dart';

class LibraryScreen extends StatefulWidget {
  const LibraryScreen({super.key});
  @override
  State<LibraryScreen> createState() => _LibraryScreenState();
}

class _LibraryScreenState extends State<LibraryScreen> {
  List<Book> _favorites = [];
  List<dynamic> _progress = [];
  bool _loading = true;
  String? _error;
  @override
  void initState() { super.initState(); _load(); }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final results = await Future.wait([ApiService.instance.get('/favorites'), ApiService.instance.get('/reading-progress')]);
      _favorites = (results[0] as List).map((e) => Book.fromJson(Map<String, dynamic>.from(e as Map))).toList();
      _progress = results[1] as List;
    } catch (e) { _error = e.toString(); }
    if (mounted) setState(() => _loading = false);
  }

  @override
  Widget build(BuildContext context) => SafeArea(child: RefreshIndicator(onRefresh: _load, child: ListView(padding: const EdgeInsets.only(bottom: 28), children: [
    const PageHeading(title: 'My Library', subtitle: 'Your saved books and reading journey.'),
    if (_loading) const SizedBox(height: 260, child: LoadingView())
    else if (_error != null) Padding(padding: const EdgeInsets.all(20), child: EmptyView(title: 'Library unavailable', subtitle: _error!, icon: Icons.cloud_off_outlined))
    else ...[
      Padding(padding: const EdgeInsets.symmetric(horizontal: 20), child: SectionCard(child: Row(children: [Expanded(child: _stat('SAVED BOOKS', '${_favorites.length}')), Container(width: 1, height: 38, color: const Color(0xFFEDE8E1)), Expanded(child: _stat('READING TRACKED', '${_progress.length}'))]))),
      const Padding(padding: EdgeInsets.fromLTRB(20, 22, 20, 10), child: Text('Saved for later', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: ink))),
      if (_favorites.isEmpty) const Padding(padding: EdgeInsets.all(18), child: EmptyView(title: 'Your shelf is waiting', subtitle: 'Save books from Discover and they will appear here.'))
      else ..._favorites.map((book) => _bookRow(book)),
      const Padding(padding: EdgeInsets.fromLTRB(20, 22, 20, 10), child: Text('Reading progress', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: ink))),
      if (_progress.isEmpty) const Padding(padding: EdgeInsets.all(18), child: Text('Update a book’s reading status to track it here.', style: TextStyle(color: muted)))
      else ..._progress.map((p) {
        Book? book;
        for (final candidate in _favorites) {
          if ('${candidate.id}' == '${p['bookId']}') { book = candidate; break; }
        }
        return ListTile(leading: const CircleAvatar(backgroundColor: Color(0xFFF1E5DC), child: Icon(Icons.auto_stories, color: rust)), title: Text(book?.title ?? 'Book #${p['bookId']}', style: const TextStyle(fontWeight: FontWeight.w700)), subtitle: Text('${p['status'] ?? ''}'.replaceAll('_', ' ').toLowerCase()), trailing: const Icon(Icons.chevron_right), onTap: book == null
            ? null
            : () => Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => BookDetailScreen(book: book!),
          ),
        ).then((_) => _load()));
      }),
    ],
  ])));

  Widget _stat(String label, String value) => Column(children: [Text(value, style: const TextStyle(fontSize: 23, fontWeight: FontWeight.w800, color: ink)), const SizedBox(height: 4), Text(label, style: const TextStyle(fontSize: 9, letterSpacing: 1, color: muted, fontWeight: FontWeight.w700))]);

  Widget _bookRow(Book book) => Padding(padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 6), child: InkWell(onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => BookDetailScreen(book: book))).then((_) => _load()), child: SectionCard(child: Row(children: [CoverImage(url: book.coverUrl, width: 62, height: 88), const SizedBox(width: 14), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(book.title, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800, color: ink)), const SizedBox(height: 4), Text(book.author, style: const TextStyle(color: muted, fontSize: 12)), if (book.genre.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 7), child: Text(book.genre.toUpperCase(), style: const TextStyle(color: rust, fontSize: 9, letterSpacing: 1, fontWeight: FontWeight.w800)))])), const Icon(Icons.chevron_right, color: muted)]))));
}
