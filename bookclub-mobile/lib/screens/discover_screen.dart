import 'package:flutter/material.dart';
import '../models/book.dart';
import '../services/api_service.dart';
import '../widgets/app_widgets.dart';
import 'book_detail_screen.dart';

class DiscoverScreen extends StatefulWidget {
  const DiscoverScreen({super.key});
  @override
  State<DiscoverScreen> createState() => _DiscoverScreenState();
}

class _DiscoverScreenState extends State<DiscoverScreen> {
  final _search = TextEditingController();
  List<Book> _books = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() { super.initState(); _loadBooks(); }
  @override
  void dispose() { _search.dispose(); super.dispose(); }

  Future<void> _loadBooks({String? query}) async {
    setState(() { _loading = true; _error = null; });
    try {
      final result = await ApiService.instance.get('/books', query: (query == null || query.trim().isEmpty) ? null : {'search': query.trim()});
      _books = (result as List).map((e) => Book.fromJson(Map<String, dynamic>.from(e as Map))).toList();
    } catch (e) { _error = e.toString(); }
    if (mounted) setState(() => _loading = false);
  }

  @override
  Widget build(BuildContext context) => SafeArea(child: RefreshIndicator(
    onRefresh: () => _loadBooks(query: _search.text),
    child: CustomScrollView(slivers: [
      SliverToBoxAdapter(child: Padding(padding: const EdgeInsets.fromLTRB(20, 22, 20, 14), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('A world between\nthe covers.', style: TextStyle(fontSize: 31, height: 1.12, fontWeight: FontWeight.w800, color: ink)),
        const SizedBox(height: 8),
        const Text('Find your next story and meet people who love reading.', style: TextStyle(color: muted, height: 1.4)),
        const SizedBox(height: 20),
        TextField(controller: _search, onSubmitted: (v) => _loadBooks(query: v), decoration: InputDecoration(hintText: 'Search books or authors', prefixIcon: const Icon(Icons.search), suffixIcon: IconButton(onPressed: () { _search.clear(); _loadBooks(); }, icon: const Icon(Icons.close)))),
        const SizedBox(height: 20),
        Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [const Text('Explore the library', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800, color: ink)), Text('${_books.length} books', style: const TextStyle(color: muted, fontSize: 12))]),
      ]))),
      if (_loading) const SliverFillRemaining(child: LoadingView())
      else if (_error != null) SliverFillRemaining(child: EmptyView(title: 'Could not load books', subtitle: _error!, icon: Icons.cloud_off_outlined))
      else if (_books.isEmpty) const SliverFillRemaining(child: EmptyView(title: 'No books found', subtitle: 'Try another title or author.'))
      else SliverPadding(padding: const EdgeInsets.fromLTRB(18, 4, 18, 28), sliver: SliverGrid.builder(
        itemCount: _books.length,
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: 2, mainAxisSpacing: 16, crossAxisSpacing: 14, childAspectRatio: .66),
        itemBuilder: (context, index) {
          final book = _books[index];
          return InkWell(
            onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => BookDetailScreen(book: book))),
            borderRadius: BorderRadius.circular(16),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Expanded(
                child: SizedBox(
                  width: double.infinity,
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(14),
                    child: book.coverUrl.isEmpty
                        ? Container(color: const Color(0xFFE9E0D6), child: const Icon(Icons.menu_book, size: 46, color: rust))
                        : Image.network(
                            book.coverUrl,
                            fit: BoxFit.cover,
                            errorBuilder: (_, __, ___) => Container(color: const Color(0xFFE9E0D6), child: const Icon(Icons.menu_book, size: 46, color: rust)),
                          ),
                  ),
                ),
              ),
              const SizedBox(height: 9),
              Text(book.title, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800, color: ink, fontSize: 14)),
              const SizedBox(height: 3),
              Text(book.author, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: muted, fontSize: 12)),
              if (book.genre.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 6), child: Text(book.genre.toUpperCase(), style: const TextStyle(color: rust, letterSpacing: 1.1, fontSize: 9, fontWeight: FontWeight.w800))),
            ]),
          );
        },
      )),
    ]),
  ));
}
