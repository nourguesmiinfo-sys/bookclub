import 'package:flutter/material.dart';

const Color ink = Color(0xFF263238);
const Color paper = Color(0xFFFAF8F4);
const Color rust = Color(0xFFB66A4A);
const Color muted = Color(0xFF78838A);

void showMessage(BuildContext context, String message) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(message), behavior: SnackBarBehavior.floating));
}

class PageHeading extends StatelessWidget {
  final String title;
  final String subtitle;
  const PageHeading({super.key, required this.title, this.subtitle = ''});

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 14),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(title, style: const TextStyle(fontSize: 27, fontWeight: FontWeight.w800, color: ink)),
          if (subtitle.isNotEmpty) ...[
            const SizedBox(height: 5),
            Text(subtitle, style: const TextStyle(color: muted, fontSize: 13.5)),
          ],
        ]),
      );
}

class LoadingView extends StatelessWidget {
  const LoadingView({super.key});
  @override
  Widget build(BuildContext context) => const Center(child: CircularProgressIndicator(color: rust));
}

class EmptyView extends StatelessWidget {
  final String title;
  final String subtitle;
  final IconData icon;
  const EmptyView({super.key, required this.title, required this.subtitle, this.icon = Icons.menu_book_outlined});
  @override
  Widget build(BuildContext context) => Center(
        child: Padding(
          padding: const EdgeInsets.all(28),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Icon(icon, size: 48, color: const Color(0xFFB9A99B)),
            const SizedBox(height: 12),
            Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 17, color: ink)),
            const SizedBox(height: 6),
            Text(subtitle, textAlign: TextAlign.center, style: const TextStyle(color: muted, height: 1.4)),
          ]),
        ),
      );
}

class CoverImage extends StatelessWidget {
  final String url;
  final double width;
  final double height;
  const CoverImage({super.key, required this.url, this.width = 92, this.height = 132});
  @override
  Widget build(BuildContext context) => ClipRRect(
        borderRadius: BorderRadius.circular(10),
        child: url.isEmpty
            ? Container(width: width, height: height, color: const Color(0xFFE9E0D6), child: const Icon(Icons.menu_book, color: rust, size: 34))
            : Image.network(url, width: width, height: height, fit: BoxFit.cover,
                errorBuilder: (_, __, ___) => Container(width: width, height: height, color: const Color(0xFFE9E0D6), child: const Icon(Icons.menu_book, color: rust, size: 34))),
      );
}

class SectionCard extends StatelessWidget {
  final Widget child;
  final EdgeInsets padding;
  const SectionCard({super.key, required this.child, this.padding = const EdgeInsets.all(16)});
  @override
  Widget build(BuildContext context) => Container(
        padding: padding,
        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18), border: Border.all(color: const Color(0xFFEDE8E1))),
        child: child,
      );
}
